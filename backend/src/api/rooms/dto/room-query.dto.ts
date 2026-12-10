import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { RoomType } from '../../../generated/prisma/client.js';
import { PaginationQueryDto } from '../../../common/pagination/pagination.dto.js';

export const ROOM_SORT_FIELDS = [
  'nameUk',
  'nameEn',
  'capacity',
  'createdAt',
] as const;
export type RoomSortField = (typeof ROOM_SORT_FIELDS)[number];

export class RoomQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search in Ukrainian and English names' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ enum: RoomType })
  @IsOptional()
  @IsEnum(RoomType)
  type?: RoomType;

  @ApiPropertyOptional({ description: 'Minimum number of seats' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  minCapacity?: number;

  @ApiPropertyOptional({
    description:
      'Comma-separated equipment keys; the room must have all of them',
    example: 'projector,whiteboard',
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',').filter(Boolean) : value,
  )
  @IsArray()
  @IsString({ each: true })
  equipment?: string[];

  @ApiPropertyOptional({ description: 'Admin only: include disabled rooms' })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  includeInactive?: boolean;

  @ApiPropertyOptional({ enum: ROOM_SORT_FIELDS, default: 'nameEn' })
  @IsOptional()
  @IsIn(ROOM_SORT_FIELDS)
  sortBy: RoomSortField = 'nameEn';

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'asc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder: 'asc' | 'desc' = 'asc';
}
