import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Ip,
  Header,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { TrackEventsDto } from './dto/track-event.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  /**
   * POST /events/track
   * Public endpoint for SDK to send events
   * Returns 202 Accepted - events are processed asynchronously
   *
   * Rate limit: 1000 requests/min per pixel_id (TODO: implement)
   */
  @Public()
  @Post('track')
  @HttpCode(HttpStatus.ACCEPTED)
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'POST, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type')
  async trackEvents(
    @Body() dto: TrackEventsDto,
    @Ip() ipAddress: string,
  ) {
    const result = await this.eventsService.trackEvents(dto, ipAddress);

    return {
      status: 'accepted',
      ...result,
    };
  }

  /**
   * GET /events
   * Get recent events for debugging (requires auth)
   */
  @UseGuards(JwtAuthGuard)
  @Get()
  async getRecentEvents(
    @CurrentTenant() tenantId: string,
    @Query('limit') limit?: string,
  ) {
    const limitNum = Math.min(parseInt(limit || '10', 10), 100);
    return this.eventsService.getRecentEvents(tenantId, limitNum);
  }

  /**
   * GET /events/stats
   * Get event statistics for current tenant
   */
  @UseGuards(JwtAuthGuard)
  @Get('stats')
  async getEventStats(
    @CurrentTenant() tenantId: string,
    @Query('days') days?: string,
  ) {
    const daysNum = Math.min(parseInt(days || '7', 10), 90);
    return this.eventsService.getEventStats(tenantId, daysNum);
  }
}
