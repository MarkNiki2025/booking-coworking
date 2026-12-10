import type { PaginationQueryDto } from '../pagination.dto.js';

export function pageArgs({ page, pageSize }: PaginationQueryDto) {
  return { skip: (page - 1) * pageSize, take: pageSize };
}
