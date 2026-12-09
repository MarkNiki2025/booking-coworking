// Stable error codes: the frontend translates them via next-intl,
// so the API never sends user-facing text in a specific language.
export const ErrorCode = {
  // Generic codes, used when an error has no specific code (see ApiExceptionFilter)
  BAD_REQUEST: 'BAD_REQUEST',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  /** DTO validation failed; details are in `errors: [{ field, rules }]` */
  VALIDATION_FAILED: 'VALIDATION_FAILED',

  UNAUTHORIZED: 'UNAUTHORIZED',
  ACCESS_TOKEN_EXPIRED: 'ACCESS_TOKEN_EXPIRED',
  INVALID_REFRESH_TOKEN: 'INVALID_REFRESH_TOKEN',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  EMAIL_TAKEN: 'EMAIL_TAKEN',
  FORBIDDEN: 'FORBIDDEN',

  ROOM_NOT_FOUND: 'ROOM_NOT_FOUND',
  ROOM_INACTIVE: 'ROOM_INACTIVE',
  UNKNOWN_EQUIPMENT: 'UNKNOWN_EQUIPMENT',

  BOOKING_NOT_FOUND: 'BOOKING_NOT_FOUND',
  BOOKING_NOT_OWNED: 'BOOKING_NOT_OWNED',
  BOOKING_CONFLICT: 'BOOKING_CONFLICT',
  BOOKING_INVALID_STEP: 'BOOKING_INVALID_STEP',
  BOOKING_INVALID_DURATION: 'BOOKING_INVALID_DURATION',
  BOOKING_OUTSIDE_HOURS: 'BOOKING_OUTSIDE_HOURS',
  BOOKING_IN_PAST: 'BOOKING_IN_PAST',
  BOOKING_ALREADY_CANCELLED: 'BOOKING_ALREADY_CANCELLED',
  BOOKING_ALREADY_ENDED: 'BOOKING_ALREADY_ENDED',
  BOOKING_CANCEL_TOO_LATE: 'BOOKING_CANCEL_TOO_LATE',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

/**
 * Body for HttpException: `{ statusCode, code, message, ...extra }`.
 * `extra` carries machine-readable details, e.g. suggested free slots.
 */
export function apiError(
  statusCode: number,
  code: ErrorCode,
  message: string,
  extra: Record<string, unknown> = {},
) {
  return { statusCode, code, message, ...extra };
}
