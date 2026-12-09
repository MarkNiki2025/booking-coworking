import { ApiProperty } from '@nestjs/swagger';
import { RoomType } from '../../generated/prisma/client.js';

export class RoomResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  nameUk: string;

  @ApiProperty()
  nameEn: string;

  @ApiProperty({ enum: RoomType })
  type: RoomType;

  @ApiProperty()
  capacity: number;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty({ type: [String], example: ['projector', 'whiteboard'] })
  equipment: string[];
}
