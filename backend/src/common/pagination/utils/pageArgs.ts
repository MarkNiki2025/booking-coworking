import type { PaginationQueryDto } from '../pagination.dto.js';

export default function pageArgs({ page, pageSize }: PaginationQueryDto) {
  return { skip: (page - 1) * pageSize, take: pageSize };
}
