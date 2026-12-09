export interface FieldError {
  field: string;
  /** class-validator rule names, translated via the Validation namespace */
  rules: string[];
}

export interface TimeSlot {
  startAt: string;
  endAt: string;
}

/** Error body returned by the backend for every failed request */
export interface ApiErrorBody {
  statusCode?: number;
  code?: string;
  message?: string;
  errors?: FieldError[];
  suggestions?: TimeSlot[];
}

export type PaginationQuery = {
  page?: number;
  /** 1..50, the backend default is 10 */
  pageSize?: number;
};

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
