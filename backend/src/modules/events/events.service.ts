import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { TrackEventsDto, EventDto } from './dto/track-event.dto';

export const EVENTS_QUEUE = 'pixel-events';

export interface QueuedEvent {
  pixelId: string;
  tenantId: string;
  event: EventDto;
  receivedAt: Date;
}

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(EVENTS_QUEUE) private readonly eventsQueue: Queue,
  ) {}

  /**
   * Receives events from SDK and enqueues for processing
   * Returns 202 Accepted immediately
   */
  async trackEvents(dto: TrackEventsDto, ipAddress?: string): Promise<{ accepted: number; queued: number }> {
    // Validate pixel exists and is active
    const pixel = await this.prisma.pixelConfig.findUnique({
      where: { pixelId: dto.pixel_id },
      select: { pixelId: true, tenantId: true, isActive: true },
    });

    if (!pixel) {
      throw new BadRequestException(`Invalid pixel_id: ${dto.pixel_id}`);
    }

    if (!pixel.isActive) {
      this.logger.warn(`Pixel ${dto.pixel_id} is inactive, rejecting events`);
      throw new BadRequestException('Pixel is inactive');
    }

    // Update lastSeenAt
    await this.prisma.pixelConfig.update({
      where: { pixelId: dto.pixel_id },
      data: { lastSeenAt: new Date() },
    });

    // Enqueue each event for processing
    const jobs = dto.events.map((event) => ({
      name: 'process-event',
      data: {
        pixelId: pixel.pixelId,
        tenantId: pixel.tenantId,
        event: {
          ...event,
          user_data: {
            ...event.user_data,
            ip_address: event.user_data.ip_address || ipAddress,
          },
        },
        receivedAt: new Date(),
      } as QueuedEvent,
      opts: {
        // Deduplication by event_id
        jobId: `${dto.pixel_id}:${event.event_id}`,
        // Retry failed jobs
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        // Remove completed jobs after 24h
        removeOnComplete: { age: 86400 },
        removeOnFail: { age: 604800 }, // Keep failed for 7 days
      },
    }));

    await this.eventsQueue.addBulk(jobs);

    this.logger.log(`Queued ${dto.events.length} events for pixel ${dto.pixel_id}`);

    return {
      accepted: dto.events.length,
      queued: dto.events.length,
    };
  }

  /**
   * Get recent events for a pixel (for debugging)
   */
  async getRecentEvents(tenantId: string, limit = 10) {
    const pixel = await this.prisma.pixelConfig.findFirst({
      where: { tenantId },
      select: { pixelId: true },
    });

    if (!pixel) {
      return { events: [], total: 0 };
    }

    const [events, total] = await Promise.all([
      this.prisma.pixelEvent.findMany({
        where: { pixelId: pixel.pixelId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: {
          id: true,
          eventId: true,
          eventName: true,
          eventTime: true,
          eventUrl: true,
          anonymousId: true,
          sessionId: true,
          customData: true,
          status: true,
          createdAt: true,
        },
      }),
      this.prisma.pixelEvent.count({
        where: { pixelId: pixel.pixelId },
      }),
    ]);

    return { events, total };
  }

  /**
   * Get event statistics for a pixel
   */
  async getEventStats(tenantId: string, days = 7) {
    const pixel = await this.prisma.pixelConfig.findFirst({
      where: { tenantId },
      select: { pixelId: true },
    });

    if (!pixel) {
      return { stats: [] };
    }

    const since = new Date();
    since.setDate(since.getDate() - days);

    const stats = await this.prisma.pixelEvent.groupBy({
      by: ['eventName'],
      where: {
        pixelId: pixel.pixelId,
        createdAt: { gte: since },
      },
      _count: { id: true },
    });

    return {
      stats: stats.map((s) => ({
        eventName: s.eventName,
        count: s._count.id,
      })),
    };
  }
}
