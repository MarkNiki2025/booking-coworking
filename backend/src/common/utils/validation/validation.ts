import { BadRequestException, HttpStatus } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import { apiError, ErrorCode } from '../../api/api-error.js';

export interface FieldError {
  /** Path to the field, e.g. `email` or `equipment.0` */
  field: string;
  /** class-validator rule names, e.g. `isEmail`, `minLength`; translated on the frontend */
  rules: string[];
}

function flatten(errors: ValidationError[], parent = ''): FieldError[] {
  return errors.flatMap((error) => {
    const field = parent ? `${parent}.${error.property}` : error.property;
    const own = error.constraints
      ? [{ field, rules: Object.keys(error.constraints) }]
      : [];
    return [...own, ...flatten(error.children ?? [], field)];
  });
}

/**
 * Replaces the default English messages of ValidationPipe with machine-readable
 * rule names, so the frontend can show "Invalid email" in the user's language.
 */
export function validationExceptionFactory(errors: ValidationError[]) {
  return new BadRequestException(
    apiError(
      HttpStatus.BAD_REQUEST,
      ErrorCode.VALIDATION_FAILED,
      'Validation failed',
      {
        errors: flatten(errors),
      },
    ),
  );
}
