import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  ValidateNested,
  IsNumber,
  IsObject,
  IsEmail,
  MaxLength,
  ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * User data for matching and attribution
 */
export class UserDataDto {
  @IsString()
  @IsNotEmpty()
  client_id: string; // Anonymous ID from cookie

  @IsOptional()
  @IsString()
  session_id?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  user_agent?: string;

  @IsOptional()
  @IsString()
  ip_address?: string;

  // Facebook tracking params
  @IsOptional()
  @IsString()
  fbclid?: string;

  @IsOptional()
  @IsString()
  fbc?: string;

  @IsOptional()
  @IsString()
  fbp?: string;
}

/**
 * Single event in the batch
 */
export class EventDto {
  @IsString()
  @IsNotEmpty()
  event_id: string; // Client-generated UUID for deduplication

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  event_name: string; // PageView, Lead, Purchase, etc.

  @IsNumber()
  event_time: number; // Unix timestamp

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  event_url?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  referrer_url?: string;

  @ValidateNested()
  @Type(() => UserDataDto)
  user_data: UserDataDto;

  @IsOptional()
  @IsObject()
  custom_data?: Record<string, unknown>; // { value, currency, product_id, etc. }
}

/**
 * Batch of events from SDK
 * POST /events/track
 */
export class TrackEventsDto {
  @IsString()
  @IsNotEmpty()
  pixel_id: string; // FP-XXXXXX

  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMaxSize(100) // Max 100 events per batch
  @Type(() => EventDto)
  events: EventDto[];
}
