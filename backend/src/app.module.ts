import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { AuthModule } from './api/auth/auth.module.js';
import { BookingsModule } from './api/bookings/bookings.module.js';
import { DashboardModule } from './api/dashboard/dashboard.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { RoomsModule } from './api/rooms/rooms.module.js';
import { UsersModule } from './api/users/users.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Loads backend/.env and makes ConfigService available everywhere
    ConfigModule.forRoot({ isGlobal: true }),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ...(process.env.OBSERVE_APP_KEY && process.env.OBSERVE_APP_SECRET
      ? [
          ObserveModule.forRoot({
            appKey: process.env.OBSERVE_APP_KEY,
            appSecret: process.env.OBSERVE_APP_SECRET,
            serviceId: 'backend',
          }),
        ]
      : []),
    PrismaModule,
    UsersModule,
    AuthModule,
    RoomsModule,
    BookingsModule,
    DashboardModule,
  ],
})
export class AppModule {}
