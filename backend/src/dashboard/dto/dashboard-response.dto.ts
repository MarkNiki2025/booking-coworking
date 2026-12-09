import { ApiProperty } from '@nestjs/swagger';
import { BookingResponseDto } from '../../bookings/dto/booking-response.dto.js';

class ActiveBookingsDto {
  @ApiProperty({ description: 'Upcoming and ongoing bookings of the current user' })
  count: number;

  @ApiProperty({ nullable: true, type: Date, description: 'Start of the nearest one' })
  nextStartAt: Date | null;
}

class MonthHoursDto {
  @ApiProperty({ example: 14 }) hours: number;
  @ApiProperty({ example: 11 }) previousMonthHours: number;
  @ApiProperty({ example: 3, description: 'hours - previousMonthHours' }) diff: number;
}

class FreeNowDto {
  @ApiProperty({ example: 3 }) free: number;
  @ApiProperty({ example: 5 }) total: number;
}

class DayLoadDto {
  @ApiProperty({ example: '2026-12-07' }) date: string;
  @ApiProperty({ example: 12.5 }) bookedHours: number;
  @ApiProperty({ example: 23 }) loadPercent: number;
}

export class DashboardResponseDto {
  @ApiProperty({ type: ActiveBookingsDto }) activeBookings: ActiveBookingsDto;
  @ApiProperty({ type: MonthHoursDto }) hoursThisMonth: MonthHoursDto;
  @ApiProperty({ type: FreeNowDto }) freeNow: FreeNowDto;
  @ApiProperty({ type: [DayLoadDto], description: 'Monday..Sunday of the current week' })
  weeklyLoad: DayLoadDto[];
  @ApiProperty({ type: [BookingResponseDto], description: 'Up to 3 nearest bookings' })
  upcoming: BookingResponseDto[];
}
