import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../../common/pagination/pagination.dto.js';
import { RoomType } from '../../../generated/prisma/client.js';

export class RoomResponseDto {
  id: string;
  nameUk: string;
  nameEn: string;

  // Prisma enums are plain objects, not TS enums, so the plugin can't list their values
  @ApiProperty({ enum: RoomType })
  type: RoomType;

  capacity: number;
  isActive: boolean;

  @ApiProperty({ example: ['projector', 'whiteboard'] })
  equipment: string[];
}

export class RoomsPageDto extends PageMetaDto {
  items: RoomResponseDto[];
}
