import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BookingStatus } from '../../../generated/prisma/client.js';

class BookingRoomDto {
  id: string;
  nameUk: string;
  nameEn: string;
}

class BookingUserDto {
  id: string;
  name: string;
  email: string;
}

export class BookingResponseDto {
  id: string;
  roomId: string;
  userId: string;
  startAt: Date;
  endAt: Date;
  @ApiProperty({ enum: BookingStatus }) status: BookingStatus;
  @ApiProperty({ type: Date, nullable: true }) cancelledAt: Date | null;
  createdAt: Date;
  room: BookingRoomDto;
  @ApiPropertyOptional({ description: 'Admin lists only' })
  user?: BookingUserDto;
}

export class ScheduleItemDto {
  id: string;
  roomId: string;
  startAt: Date;
  endAt: Date;
  @ApiProperty({ description: 'Shown as "Yours" on the timeline' })
  isMine: boolean;
  @ApiPropertyOptional({ description: 'Admins only' }) userName?: string;
}
