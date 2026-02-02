import { IsString, IsOptional, IsObject, IsBoolean } from 'class-validator';

export class UpdatePixelDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsObject()
  @IsOptional()
  settings?: {
    trackPageViews?: boolean;
    trackClicks?: boolean;
    allowedDomains?: string[];
    sessionTimeout?: number;
  };
}
