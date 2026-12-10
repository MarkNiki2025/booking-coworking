import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule, ObserveInstrument } from './app.module.js';
import { configureApp } from './app.setup.js';
import { ACCESS_COOKIE } from './api/auth/services/auth-cookies.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  configureApp(app);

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
  await app.listen(app.get(ConfigService).get<number>('PORT', 4000));
}
await bootstrap();
