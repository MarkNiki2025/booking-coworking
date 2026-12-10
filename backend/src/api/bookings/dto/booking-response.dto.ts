import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PageMetaDto } from '../../../common/pagination/pagination.dto.js';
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

export class BookingsPageDto extends PageMetaDto {
  items: BookingResponseDto[];
}

class BookingCountsDto {
  upcoming: number;
  past: number;
  cancelled: number;
}

export class MyBookingsPageDto extends BookingsPageDto {
  counts: BookingCountsDto;
}
