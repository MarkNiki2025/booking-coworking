import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BookingStatus } from '../../generated/prisma/client.js';

class BookingRoomDto {
  @ApiProperty() id: string;
  @ApiProperty() nameUk: string;
  @ApiProperty() nameEn: string;
}

class BookingUserDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty() email: string;
}

export class BookingResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() roomId: string;
  @ApiProperty() userId: string;
  @ApiProperty() startAt: Date;
  @ApiProperty() endAt: Date;
  @ApiProperty({ enum: BookingStatus }) status: BookingStatus;
  @ApiPropertyOptional({ nullable: true }) cancelledAt: Date | null;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: BookingRoomDto }) room: BookingRoomDto;
  @ApiPropertyOptional({ type: BookingUserDto, description: 'Admin lists only' })
  user?: BookingUserDto;
}

/** One block on the timeline. Other people's bookings show no personal data to users. */
export class ScheduleItemDto {
  @ApiProperty() id: string;
  @ApiProperty() roomId: string;
  @ApiProperty() startAt: Date;
  @ApiProperty() endAt: Date;
  @ApiProperty({ description: 'Shown as "Yours" on the timeline' }) isMine: boolean;
  @ApiPropertyOptional({ description: 'Admins only' }) userName?: string;
}
