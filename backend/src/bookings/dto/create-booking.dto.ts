import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsUUID } from 'class-validator';

export class CreateBookingDto {
  @ApiProperty()
  @IsUUID()
  roomId: string;

  @ApiProperty({ example: '2026-12-10T14:00:00+02:00', description: 'ISO 8601 with offset' })
  @IsISO8601({ strict: true })
  startAt: string;

  @ApiProperty({ example: '2026-12-10T15:00:00+02:00' })
  @IsISO8601({ strict: true })
  endAt: string;
}
