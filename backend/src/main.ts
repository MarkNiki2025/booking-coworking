import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { AppModule, ObserveInstrument } from './app.module.js';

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

  // 4000 so it does not clash with Next.js on 3000
  await app.listen(config.get<number>('PORT', 4000));
}
await bootstrap();
