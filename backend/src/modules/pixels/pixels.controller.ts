import { Controller, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { PixelsService } from './pixels.service';
import { UpdatePixelDto } from './dto/update-pixel.dto';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';

@Controller('pixels')
@UseGuards(JwtAuthGuard)
export class PixelsController {
  constructor(private readonly pixelsService: PixelsService) {}

  /**
   * GET /pixels
   * Get or create pixel for current tenant with installation snippet
   */
  @Get()
  async getPixel(@CurrentTenant() tenantId: string) {
    return this.pixelsService.getPixelWithSnippet(tenantId);
  }

  /**
   * GET /pixels/status
   * Get installation status for current tenant's pixel
   */
  @Get('status')
  async getStatus(@CurrentTenant() tenantId: string) {
    return this.pixelsService.getInstallationStatus(tenantId);
  }

  /**
   * PATCH /pixels
   * Update pixel configuration
   */
  @Patch()
  async updatePixel(
    @CurrentTenant() tenantId: string,
    @Body() dto: UpdatePixelDto,
  ) {
    return this.pixelsService.updatePixel(tenantId, dto);
  }

  /**
   * GET /pixels/ping/:pixelId
   * Public endpoint for SDK to report installation
   * Called when pixel loads on client site
   */
  @Public()
  @Get('ping/:pixelId')
  async pingPixel(@Param('pixelId') pixelId: string) {
    return this.pixelsService.markInstalled(pixelId);
  }
}
