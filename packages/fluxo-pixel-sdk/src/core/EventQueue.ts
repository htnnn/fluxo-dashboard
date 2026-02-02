import type { TrackEvent } from '../types';
import { Storage } from './Storage';

const QUEUE_KEY = 'event_queue';
const MAX_QUEUE_SIZE = 100;

export class EventQueue {
  private queue: TrackEvent[] = [];
  private onFlush?: (events: TrackEvent[]) => Promise<boolean>;

  constructor() {
    // Load persisted queue on init
    const stored = Storage.get<TrackEvent[]>(QUEUE_KEY);
    if (stored && Array.isArray(stored)) {
      this.queue = stored;
    }
  }

  /**
   * Set flush callback
   */
  setFlushHandler(handler: (events: TrackEvent[]) => Promise<boolean>): void {
    this.onFlush = handler;
  }

  /**
   * Add event to queue
   */
  push(event: TrackEvent): void {
    this.queue.push(event);

    // Trim if over max size
    if (this.queue.length > MAX_QUEUE_SIZE) {
      this.queue = this.queue.slice(-MAX_QUEUE_SIZE);
    }

    this.persist();
  }

  /**
   * Get batch of events for sending
   */
  getBatch(size: number): TrackEvent[] {
    return this.queue.slice(0, size);
  }

  /**
   * Remove sent events from queue
   */
  removeBatch(count: number): void {
    this.queue = this.queue.slice(count);
    this.persist();
  }

  /**
   * Flush events to server
   */
  async flush(batchSize: number): Promise<boolean> {
    if (this.queue.length === 0 || !this.onFlush) {
      return true;
    }

    const batch = this.getBatch(batchSize);
    const success = await this.onFlush(batch);

    if (success) {
      this.removeBatch(batch.length);
    }

    return success;
  }

  getAll(): TrackEvent[] {
    return [...this.queue];
  }

  clear(): void {
    this.queue = [];
    this.persist();
  }

  size(): number {
    return this.queue.length;
  }

  private persist(): void {
    Storage.set(QUEUE_KEY, this.queue);
  }
}
