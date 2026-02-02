import type {
  FluxoConfig,
  TrackEvent,
  UserTraits,
  FluxoPixelInstance,
  ApiPayload,
  ApiEvent,
} from '../types';
import { EventQueue } from './EventQueue';
import { Storage } from './Storage';
import { uuid } from '../utils/uuid';

const SESSION_KEY = 'session_id';
const USER_KEY = 'user_id';
const CLIENT_ID_KEY = 'client_id';
const DEFAULT_SESSION_TIMEOUT = 30; // minutes
const DEFAULT_FLUSH_INTERVAL = 5000; // 5 seconds
const DEFAULT_BATCH_SIZE = 10;
const MAX_RETRIES = 3;

export class FluxoPixel implements FluxoPixelInstance {
  private config: FluxoConfig;
  private queue: EventQueue;
  private sessionId: string;
  private clientId: string;
  private userId: string | null = null;
  private userTraits: UserTraits = {};
  private debugMode = false;
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private isFlushing = false;

  // Facebook tracking params
  private fbclid: string | null = null;
  private fbc: string | null = null;
  private fbp: string | null = null;

  constructor(config: FluxoConfig) {
    this.config = {
      trackPageViews: true,
      sessionTimeout: DEFAULT_SESSION_TIMEOUT,
      flushInterval: DEFAULT_FLUSH_INTERVAL,
      batchSize: DEFAULT_BATCH_SIZE,
      apiEndpoint: 'http://localhost:3000',
      ...config,
    };

    this.queue = new EventQueue();
    this.clientId = this.getOrCreateClientId();
    this.sessionId = this.getOrCreateSession();
    this.userId = Storage.get<string>(USER_KEY);

    // Capture Facebook params
    this.captureFacebookParams();

    // Set up flush handler
    this.queue.setFlushHandler(this.sendEvents.bind(this));

    // Start flush timer
    this.startFlushTimer();

    // Flush on page unload
    this.setupUnloadHandler();

    // Auto page view
    if (this.config.trackPageViews) {
      this.page();
    }

    // Ping the server to confirm installation
    this.pingServer();

    this.log('Fluxo Pixel initialized', this.config.pixelId);
  }

  /**
   * Track a custom event
   */
  track(eventName: string, properties?: Record<string, unknown>): void {
    const event = this.createEvent('track', eventName, properties);
    this.queue.push(event);
    this.log('Track:', eventName, properties);
  }

  /**
   * Identify a user
   */
  identify(userId: string, traits?: UserTraits): void {
    this.userId = userId;
    this.userTraits = { ...this.userTraits, ...traits };
    Storage.set(USER_KEY, userId);

    const event = this.createEvent('identify', 'Identify', {
      userId,
      ...traits,
    });
    this.queue.push(event);
    this.log('Identify:', userId, traits);
  }

  /**
   * Track a page view
   */
  page(name?: string, properties?: Record<string, unknown>): void {
    const pageName = name || 'PageView';
    const pageProps = {
      ...properties,
      page_title: document.title,
      page_path: window.location.pathname,
    };

    const event = this.createEvent('page', pageName, pageProps);
    this.queue.push(event);
    this.log('Page:', pageName, pageProps);
  }

  /**
   * Enable/disable debug mode
   */
  debug(enabled: boolean): void {
    this.debugMode = enabled;
    this.log('Debug mode:', enabled ? 'enabled' : 'disabled');
  }

  /**
   * Force flush all queued events
   */
  async flush(): Promise<void> {
    await this.flushEvents();
  }

  /**
   * Get queued events count (for testing)
   */
  getQueueSize(): number {
    return this.queue.size();
  }

  private createEvent(
    type: 'track' | 'identify' | 'page',
    name: string,
    properties?: Record<string, unknown>
  ): TrackEvent {
    return {
      id: uuid(),
      type,
      name,
      properties,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId || undefined,
      url: window.location.href,
      referrer: document.referrer,
    };
  }

  private getOrCreateClientId(): string {
    let clientId = Storage.get<string>(CLIENT_ID_KEY);
    if (!clientId) {
      clientId = uuid();
      Storage.set(CLIENT_ID_KEY, clientId);
    }
    return clientId;
  }

  private getOrCreateSession(): string {
    const stored = Storage.get<{ id: string; lastActive: number }>(SESSION_KEY);
    const now = Date.now();
    const timeout = this.config.sessionTimeout! * 60 * 1000;

    if (stored && now - stored.lastActive < timeout) {
      // Update last active time
      Storage.set(SESSION_KEY, { ...stored, lastActive: now });
      return stored.id;
    }

    // Create new session
    const newSession = { id: uuid(), lastActive: now };
    Storage.set(SESSION_KEY, newSession);
    return newSession.id;
  }

  /**
   * Capture Facebook tracking parameters from URL and cookies
   */
  private captureFacebookParams(): void {
    // Get fbclid from URL
    const urlParams = new URLSearchParams(window.location.search);
    this.fbclid = urlParams.get('fbclid');

    // Get fbc and fbp from cookies
    try {
      const cookies = document.cookie.split(';').reduce((acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        acc[key] = value;
        return acc;
      }, {} as Record<string, string>);

      this.fbc = cookies['_fbc'] || null;
      this.fbp = cookies['_fbp'] || null;
    } catch {
      // Cookies might be inaccessible
    }

    this.log('Facebook params:', { fbclid: this.fbclid, fbc: this.fbc, fbp: this.fbp });
  }

  private startFlushTimer(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }

    this.flushTimer = setInterval(() => {
      this.flushEvents();
    }, this.config.flushInterval);
  }

  private setupUnloadHandler(): void {
    window.addEventListener('beforeunload', () => {
      this.flushEventsSync();
    });

    // Also flush on visibility change (tab hidden)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.flushEventsSync();
      }
    });
  }

  private async flushEvents(): Promise<void> {
    if (this.isFlushing || this.queue.size() === 0) {
      return;
    }

    this.isFlushing = true;

    try {
      await this.queue.flush(this.config.batchSize!);
    } finally {
      this.isFlushing = false;
    }
  }

  /**
   * Sync flush using sendBeacon (for unload)
   */
  private flushEventsSync(): void {
    if (this.queue.size() === 0) {
      return;
    }

    const events = this.queue.getBatch(this.config.batchSize!);
    const payload = this.buildPayload(events);

    try {
      const endpoint = `${this.config.apiEndpoint}/events/track`;
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      navigator.sendBeacon(endpoint, blob);
      this.queue.removeBatch(events.length);
      this.log('Beacon sent:', events.length, 'events');
    } catch (error) {
      this.log('Beacon failed:', error);
    }
  }

  /**
   * Send events to API
   */
  private async sendEvents(events: TrackEvent[]): Promise<boolean> {
    const payload = this.buildPayload(events);
    const endpoint = `${this.config.apiEndpoint}/events/track`;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
          mode: 'cors',
        });

        if (response.ok || response.status === 202) {
          this.log('Events sent successfully:', events.length);
          return true;
        }

        this.log('Server error:', response.status);
      } catch (error) {
        this.log('Network error:', error);
      }

      // Wait before retry (exponential backoff)
      if (attempt < MAX_RETRIES - 1) {
        await this.delay(Math.pow(2, attempt) * 1000);
      }
    }

    return false;
  }

  /**
   * Build API payload from events
   */
  private buildPayload(events: TrackEvent[]): ApiPayload {
    const apiEvents: ApiEvent[] = events.map((event) => ({
      event_id: event.id,
      event_name: event.name,
      event_time: Math.floor(event.timestamp / 1000), // Convert to unix timestamp
      event_url: event.url,
      referrer_url: event.referrer,
      user_data: {
        client_id: this.clientId,
        session_id: event.sessionId,
        email: this.userTraits.email,
        phone: this.userTraits.phone,
        user_agent: navigator.userAgent,
        fbclid: this.fbclid || undefined,
        fbc: this.fbc || undefined,
        fbp: this.fbp || undefined,
      },
      custom_data: event.properties,
    }));

    return {
      pixel_id: this.config.pixelId,
      events: apiEvents,
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private pingServer(): void {
    const pingUrl = `${this.config.apiEndpoint}/pixels/ping/${this.config.pixelId}`;

    fetch(pingUrl, { method: 'GET', mode: 'cors' }).catch(() => {
      // Silently fail - ping is optional
    });
  }

  private log(...args: unknown[]): void {
    if (this.debugMode || this.config.debug) {
      console.log('[FluxoPixel]', ...args);
    }
  }
}
