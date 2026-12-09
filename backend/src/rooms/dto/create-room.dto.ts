import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { RoomType } from '../../generated/prisma/client.js';

export class CreateRoomDto {
  @ApiProperty({ example: 'Дельта' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nameUk: string;

  @ApiProperty({ example: 'Delta' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nameEn: string;

  @ApiProperty({ enum: RoomType })
  @IsEnum(RoomType)
  type: RoomType;

  @ApiProperty({ example: 8, minimum: 1, maximum: 100 })
  @IsInt()
  @Min(1)
  @Max(100)
  capacity: number;

  @ApiPropertyOptional({ example: ['projector', 'whiteboard'], description: 'Equipment keys' })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  equipment?: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
