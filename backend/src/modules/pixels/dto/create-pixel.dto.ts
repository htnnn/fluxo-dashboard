import { IsString, IsOptional, IsObject } from 'class-validator';

export class CreatePixelDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsObject()
  @IsOptional()
  settings?: {
    trackPageViews?: boolean;
    trackClicks?: boolean;
    allowedDomains?: string[];
    sessionTimeout?: number;
  };
}
