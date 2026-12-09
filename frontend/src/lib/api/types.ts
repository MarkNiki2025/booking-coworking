export type Role = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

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
