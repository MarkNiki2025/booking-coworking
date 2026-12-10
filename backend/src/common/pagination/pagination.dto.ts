import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize: number = 10;
}

/**
 * Page info that every paginated response has. Swagger can't describe the generic
 * `Paginated<T>`, so each list extends this class and adds its own typed `items`.
 */
export class PageMetaDto {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
