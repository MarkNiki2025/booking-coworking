import { BadRequestException } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import { validationExceptionFactory } from './validation.js';

describe('validationExceptionFactory', () => {
  it('turns class-validator errors into codes with field and rule names', () => {
    const errors = [
      {
        property: 'email',
        constraints: { isEmail: 'email must be an email' },
        children: [],
      },
      {
        property: 'password',
        constraints: { minLength: 'too short', isString: 'must be a string' },
        children: [],
      },
    ] as ValidationError[];

    const exception = validationExceptionFactory(errors);

    expect(exception).toBeInstanceOf(BadRequestException);
    expect(exception.getResponse()).toEqual({
      statusCode: 400,
      code: 'VALIDATION_FAILED',
      message: 'Validation failed',
      errors: [
        { field: 'email', rules: ['isEmail'] },
        { field: 'password', rules: ['minLength', 'isString'] },
      ],
    });
  });
});
