import type { PaginationQueryDto } from '../pagination.dto.js';

import type Paginated from '../types.js';
export default function paginated<T>(
  items: T[],
  total: number,
  { page, pageSize }: PaginationQueryDto,
): Paginated<T> {
  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}
