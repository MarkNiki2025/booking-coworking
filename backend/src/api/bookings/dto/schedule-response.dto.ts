import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RoomType } from '../../../generated/prisma/client.js';

class ScheduleRoomDto {
  id: string;
  nameUk: string;
  nameEn: string;
  @ApiProperty({ enum: RoomType }) type: RoomType;
  capacity: number;
}

class ScheduleItemDto {
  id: string;
  roomId: string;
  startAt: Date;
  endAt: Date;
  @ApiProperty({ description: 'Shown as "Yours" on the timeline' })
  isMine: boolean;
  @ApiPropertyOptional({ description: 'Admins only' }) userName?: string;
}

export class ScheduleResponseDto {
  /** Start of the range, inclusive (UTC) */
  from: Date;
  /** End of the range, exclusive (UTC) */
  to: Date;
  rooms: ScheduleRoomDto[];
  bookings: ScheduleItemDto[];
}
