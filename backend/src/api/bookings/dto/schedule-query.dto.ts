import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsOptional, Matches } from 'class-validator';

export class ScheduleQueryDto {
  @ApiProperty({ example: '2026-12-10', description: 'Kyiv local date' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date: string;

  @ApiPropertyOptional({
    enum: [1, 7],
    default: 1,
    description: '1 = day view, 7 = week view',
  })
  @IsOptional()
  @Type(() => Number)
  @IsIn([1, 7])
  days: 1 | 7 = 1;
}
