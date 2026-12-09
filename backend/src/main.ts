import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ACCESS_COOKIE } from './auth/services/auth-cookies.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  const config = app.get(ConfigService);

  // JWT is stored in an HttpOnly cookie, so the API has to parse cookies
  app.use(cookieParser());

  // Allow the Next.js app to call the API and send cookies
  app.enableCors({
    origin: config.get<string>('FRONTEND_URL', 'http://localhost:3000'),
    credentials: true,
  });

  // Validates DTOs with class-validator and strips unknown fields
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  // Swagger UI at /docs. After POST /auth/login the browser keeps the cookie,
  // so protected routes can be tried right from the page.
  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('CoWork API')
      .setVersion('1.0')
      .addCookieAuth(ACCESS_COOKIE)
      .build(),
  );
  SwaggerModule.setup('docs', app, document);

  // 4000 so it does not clash with Next.js on 3000
  await app.listen(config.get<number>('PORT', 4000));
}
await bootstrap();
