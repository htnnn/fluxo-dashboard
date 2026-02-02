import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { EVENTS_QUEUE, QueuedEvent } from './events.service';

@Processor(EVENTS_QUEUE)
export class EventsProcessor extends WorkerHost {
  private readonly logger = new Logger(EventsProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<QueuedEvent>): Promise<void> {
    const { pixelId, event, receivedAt } = job.data;

    this.logger.debug(`Processing event ${event.event_id} (${event.event_name}) for pixel ${pixelId}`);

    try {
      // Check for duplicate (deduplication by eventId)
      const existing = await this.prisma.pixelEvent.findUnique({
        where: { eventId: event.event_id },
        select: { id: true },
      });

      if (existing) {
        this.logger.debug(`Event ${event.event_id} already exists, skipping`);
        return;
      }

      // Create the pixel event
      await this.prisma.pixelEvent.create({
        data: {
          eventId: event.event_id,
          eventName: event.event_name,
          eventTime: new Date(event.event_time * 1000), // Convert unix timestamp
          eventUrl: event.event_url,
          referrerUrl: event.referrer_url,
          anonymousId: event.user_data.client_id,
          sessionId: event.user_data.session_id,
          userEmail: event.user_data.email,
          userPhone: event.user_data.phone,
          userAgent: event.user_data.user_agent,
          ipAddress: event.user_data.ip_address,
          fbclid: event.user_data.fbclid,
          fbc: event.user_data.fbc,
          fbp: event.user_data.fbp,
          customData: event.custom_data ? JSON.parse(JSON.stringify(event.custom_data)) : {},
          pixelId: pixelId,
          status: 'PROCESSED',
          processedAt: new Date(),
        },
      });

      // Update or create session
      await this.updateSession(pixelId, event);

      // Try to link to existing Lead if email provided
      if (event.user_data.email) {
        await this.linkToLead(job.data.tenantId, event);
      }

      this.logger.debug(`Event ${event.event_id} processed successfully`);
    } catch (error) {
      this.logger.error(`Failed to process event ${event.event_id}: ${error.message}`);

      // Save failed event for debugging
      await this.prisma.pixelEvent.upsert({
        where: { eventId: event.event_id },
        create: {
          eventId: event.event_id,
          eventName: event.event_name,
          eventTime: new Date(event.event_time * 1000),
          eventUrl: event.event_url,
          anonymousId: event.user_data.client_id,
          pixelId: pixelId,
          status: 'FAILED',
          errorMessage: error.message,
        },
        update: {
          status: 'FAILED',
          errorMessage: error.message,
        },
      });

      throw error; // Re-throw to trigger retry
    }
  }

  /**
   * Update or create session tracking
   */
  private async updateSession(pixelId: string, event: any) {
    if (!event.user_data.session_id) return;

    const sessionId = event.user_data.session_id;

    try {
      await this.prisma.pixelSession.upsert({
        where: { sessionId },
        create: {
          sessionId,
          anonymousId: event.user_data.client_id,
          pixelId,
          landingPage: event.event_url,
          referrer: event.referrer_url,
          userAgent: event.user_data.user_agent,
          fbclid: event.user_data.fbclid,
          // Extract UTM params from URL if present
          ...this.extractUtmParams(event.event_url),
        },
        update: {
          lastActivityAt: new Date(),
          pageViews: { increment: event.event_name === 'PageView' ? 1 : 0 },
        },
      });
    } catch (error) {
      this.logger.warn(`Failed to update session ${sessionId}: ${error.message}`);
    }
  }

  /**
   * Extract UTM parameters from URL
   */
  private extractUtmParams(url?: string): Record<string, string | null> {
    if (!url) return {};

    try {
      const urlObj = new URL(url);
      const params: Record<string, string | null> = {};

      const utmSource = urlObj.searchParams.get('utm_source');
      const utmMedium = urlObj.searchParams.get('utm_medium');
      const utmCampaign = urlObj.searchParams.get('utm_campaign');
      const utmContent = urlObj.searchParams.get('utm_content');
      const utmTerm = urlObj.searchParams.get('utm_term');

      if (utmSource) params.utmSource = utmSource;
      if (utmMedium) params.utmMedium = utmMedium;
      if (utmCampaign) params.utmCampaign = utmCampaign;
      if (utmContent) params.utmContent = utmContent;
      if (utmTerm) params.utmTerm = utmTerm;

      return params;
    } catch {
      return {};
    }
  }

  /**
   * Try to link event to existing Lead
   */
  private async linkToLead(tenantId: string, event: any) {
    if (!event.user_data.email) return;

    try {
      const lead = await this.prisma.lead.findUnique({
        where: {
          tenantId_email: {
            tenantId,
            email: event.user_data.email,
          },
        },
        select: { id: true },
      });

      if (lead) {
        await this.prisma.pixelEvent.update({
          where: { eventId: event.event_id },
          data: { leadId: lead.id },
        });
        this.logger.debug(`Linked event ${event.event_id} to lead ${lead.id}`);
      }
    } catch (error) {
      this.logger.warn(`Failed to link event to lead: ${error.message}`);
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<QueuedEvent>) {
    this.logger.debug(`Job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<QueuedEvent>, error: Error) {
    this.logger.error(`Job ${job.id} failed: ${error.message}`);
  }
}
