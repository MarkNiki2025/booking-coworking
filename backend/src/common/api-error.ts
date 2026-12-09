// Stable error codes: the frontend translates them via next-intl,
// so the API never sends user-facing text in a specific language.
export const ErrorCode = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  ACCESS_TOKEN_EXPIRED: 'ACCESS_TOKEN_EXPIRED',
  INVALID_REFRESH_TOKEN: 'INVALID_REFRESH_TOKEN',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  EMAIL_TAKEN: 'EMAIL_TAKEN',
  FORBIDDEN: 'FORBIDDEN',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

/** Body for HttpException: `{ statusCode, code, message }`. */
export function apiError(statusCode: number, code: ErrorCode, message: string) {
  return { statusCode, code, message };
}
