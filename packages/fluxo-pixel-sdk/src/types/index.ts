export interface FluxoConfig {
  pixelId: string;
  apiEndpoint?: string;
  debug?: boolean;
  trackPageViews?: boolean;
  sessionTimeout?: number; // minutes
  flushInterval?: number; // milliseconds
  batchSize?: number; // max events per batch
}

export interface TrackEvent {
  id: string;
  type: 'track' | 'identify' | 'page';
  name: string;
  properties?: Record<string, unknown>;
  timestamp: number;
  sessionId: string;
  userId?: string;
  url?: string;
  referrer?: string;
}

export interface UserTraits {
  email?: string;
  name?: string;
  phone?: string;
  [key: string]: unknown;
}

export interface UserData {
  client_id: string;
  session_id?: string;
  email?: string;
  phone?: string;
  user_agent?: string;
  fbclid?: string;
  fbc?: string;
  fbp?: string;
}

export interface ApiEvent {
  event_id: string;
  event_name: string;
  event_time: number;
  event_url?: string;
  referrer_url?: string;
  user_data: UserData;
  custom_data?: Record<string, unknown>;
}

export interface ApiPayload {
  pixel_id: string;
  events: ApiEvent[];
}

export interface FluxoPixelInstance {
  track: (eventName: string, properties?: Record<string, unknown>) => void;
  identify: (userId: string, traits?: UserTraits) => void;
  page: (name?: string, properties?: Record<string, unknown>) => void;
  debug: (enabled: boolean) => void;
  flush: () => Promise<void>;
}

declare global {
  interface Window {
    fluxoLayer: unknown[];
    FluxoPixel: FluxoPixelInstance;
  }
}
