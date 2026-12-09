import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../common/pagination.js';

export const BOOKING_TABS = ['upcoming', 'past', 'cancelled'] as const;
export type BookingTab = (typeof BOOKING_TABS)[number];

/** "My bookings" tabs */
export class MyBookingsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: BOOKING_TABS, default: 'upcoming' })
  @IsOptional()
  @IsIn(BOOKING_TABS)
  tab: BookingTab = 'upcoming';
}

/** Admin list of everyone's bookings */
export class AllBookingsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: BOOKING_TABS })
  @IsOptional()
  @IsIn(BOOKING_TABS)
  tab?: BookingTab;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  roomId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  userId?: string;
}
