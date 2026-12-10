import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { ApiExceptionFilter } from './common/errors/api-exception.filter.js';
import { validationExceptionFactory } from './common/utils/validation/validation.js';

/**
 * HTTP setup shared by main.ts and e2e tests, so tests run the API
 * exactly as it runs in development.
 */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);

  // JWT is stored in an HttpOnly cookie, so the API has to parse cookies
  app.use(cookieParser());

  // Allow the Next.js app to call the API and send cookies
  app.enableCors({
    origin: config.get<string>('FRONTEND_URL', 'http://localhost:3000'),
    credentials: true,
  });

  // Validates DTOs with class-validator, strips unknown fields and
  // reports broken rules as codes instead of English sentences
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: validationExceptionFactory,
    }),
  );

  // Every error response has a `code` the frontend can translate
  app.useGlobalFilters(new ApiExceptionFilter());
}
