import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { generatePixelId } from './utils/pixel-id-generator';
import { generateInstallSnippet } from './utils/snippet-generator';
import { UpdatePixelDto } from './dto/update-pixel.dto';

@Injectable()
export class PixelsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get or create pixel config for a tenant
   * Each tenant has exactly one pixel
   */
  async getOrCreatePixel(tenantId: string) {
    // Check if pixel already exists for tenant
    let pixel = await this.prisma.pixelConfig.findFirst({
      where: { tenantId },
    });

    if (!pixel) {
      // Generate unique pixel ID with collision check
      let pixelId: string;
      let attempts = 0;
      const maxAttempts = 10;

      do {
        pixelId = generatePixelId();
        const existing = await this.prisma.pixelConfig.findUnique({
          where: { pixelId },
        });
        if (!existing) break;
        attempts++;
      } while (attempts < maxAttempts);

      if (attempts >= maxAttempts) {
        throw new ConflictException('Failed to generate unique pixel ID');
      }

      pixel = await this.prisma.pixelConfig.create({
        data: {
          pixelId,
          tenantId,
          settings: {
            trackPageViews: true,
            trackClicks: false,
            allowedDomains: [],
            sessionTimeout: 30,
          },
        },
      });
    }

    return pixel;
  }

  /**
   * Get pixel by tenant ID
   */
  async getPixelByTenant(tenantId: string) {
    const pixel = await this.prisma.pixelConfig.findFirst({
      where: { tenantId },
    });

    if (!pixel) {
      throw new NotFoundException('Pixel not found for this tenant');
    }

    return pixel;
  }

  /**
   * Get pixel with installation snippet
   */
  async getPixelWithSnippet(tenantId: string) {
    const pixel = await this.getOrCreatePixel(tenantId);
    const snippet = generateInstallSnippet({ pixelId: pixel.pixelId });

    return {
      ...pixel,
      installSnippet: snippet,
    };
  }

  /**
   * Update pixel configuration
   */
  async updatePixel(tenantId: string, dto: UpdatePixelDto) {
    const pixel = await this.getPixelByTenant(tenantId);

    return this.prisma.pixelConfig.update({
      where: { id: pixel.id },
      data: {
        name: dto.name,
        isActive: dto.isActive,
        settings: dto.settings ? dto.settings : undefined,
      },
    });
  }

  /**
   * Mark pixel as installed (called when SDK pings back)
   */
  async markInstalled(pixelId: string) {
    const pixel = await this.prisma.pixelConfig.findUnique({
      where: { pixelId },
    });

    if (!pixel) {
      throw new NotFoundException('Pixel not found');
    }

    return this.prisma.pixelConfig.update({
      where: { id: pixel.id },
      data: {
        installedAt: pixel.installedAt || new Date(),
        lastSeenAt: new Date(),
      },
    });
  }

  /**
   * Get installation status
   */
  async getInstallationStatus(tenantId: string) {
    const pixel = await this.getPixelByTenant(tenantId);

    return {
      pixelId: pixel.pixelId,
      isInstalled: !!pixel.installedAt,
      installedAt: pixel.installedAt,
      lastSeenAt: pixel.lastSeenAt,
      isActive: pixel.isActive,
    };
  }
}
