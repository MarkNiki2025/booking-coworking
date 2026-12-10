import { ConflictException, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import { BookingsService } from '../src/api/bookings/services/bookings.service.js';
import {
  addDays,
  kyivToUtc,
  toKyiv,
} from '../src/common/utils/time/kyiv-time.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

// Runs against the real MySQL from docker-compose (backend/.env), with the seed applied.
describe('Parallel booking of the same slot (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let bookings: BookingsService;
  const createdIds: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
    bookings = app.get(BookingsService);
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({ where: { id: { in: createdIds } } });
    await app.close();
  });

  it('lets exactly one of two simultaneous requests succeed', async () => {
    const [userA, userB] = await prisma.user.findMany({
      take: 2,
      orderBy: { email: 'asc' },
    });
    const room = await prisma.room.findFirstOrThrow({
      where: { isActive: true },
    });

    // A random 10:00–11:00 slot about a year ahead, so it never collects real bookings
    const day = addDays(
      toKyiv(new Date()).date,
      300 + Math.floor(Math.random() * 60),
    );
    const startAt = kyivToUtc(day, 10 * 60).toISOString();
    const endAt = kyivToUtc(day, 11 * 60).toISOString();
    const dto = { roomId: room.id, startAt, endAt };

    const results = await Promise.allSettled([
      bookings.create({ id: userA.id, role: userA.role }, dto),
      bookings.create({ id: userB.id, role: userB.role }, dto),
    ]);

    const succeeded = results.filter(
      (
        r,
      ): r is PromiseFulfilledResult<
        Awaited<ReturnType<BookingsService['create']>>
      > => r.status === 'fulfilled',
    );
    const failed = results.filter(
      (r): r is PromiseRejectedResult => r.status === 'rejected',
    );
    for (const r of succeeded) createdIds.push(r.value.id);

    expect(succeeded).toHaveLength(1);
    expect(failed).toHaveLength(1);
    expect(failed[0].reason).toBeInstanceOf(ConflictException);
  });
});
