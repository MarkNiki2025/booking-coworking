import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../../common/pagination/pagination.dto.js';
import { RoomType } from '../../../generated/prisma/client.js';

// Types and required fields come from the Swagger CLI plugin;
// decorators stay only where they add an example or an enum the plugin can't infer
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

/** GET /rooms */
export class RoomsPageDto extends PageMetaDto {
  items: RoomResponseDto[];
}
