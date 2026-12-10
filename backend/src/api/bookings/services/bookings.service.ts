import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { RequestUser } from '../../../common/types/auth.types.js';
import { apiError, ErrorCode } from '../../../common/errors/api-error.js';
import {
  addDays,
  kyivToUtc,
  toKyiv,
} from '../../../common/utils/time/kyiv-time.js';
import type { Paginated } from '../../../common/pagination/types.js';
import { pageArgs } from '../../../common/pagination/utils/pageArgs.js';
import { paginated } from '../../../common/pagination/utils/paginated.js';
import {
  BookingStatus,
  Prisma,
  Role,
} from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import {
  BOOKING_STEP_MINUTES,
  CANCEL_DEADLINE_MS,
  CLOSING_MINUTES,
  checkBookingTime,
  OPENING_MINUTES,
  overlaps,
} from '../rules/booking-rules.js';
import type {
  AllBookingsQueryDto,
  BookingTab,
  MyBookingsQueryDto,
} from '../dto/bookings-query.dto.js';
import type { CreateBookingDto } from '../dto/create-booking.dto.js';
import type { ScheduleQueryDto } from '../dto/schedule-query.dto.js';

const bookingInclude = {
  room: { select: { id: true, nameUk: true, nameEn: true } },
} as const;

const bookingWithUserInclude = {
  ...bookingInclude,
  user: { select: { id: true, name: true, email: true } },
} as const;

type BookingWithRoom = Prisma.BookingGetPayload<{
  include: typeof bookingInclude;
}>;
type BookingWithUser = Prisma.BookingGetPayload<{
  include: typeof bookingWithUserInclude;
}>;

export interface TimeSlot {
  startAt: string;
  endAt: string;
}

/** Thrown inside the transaction; turned into a 409 with suggestions outside it. */
class SlotTakenError extends Error {}

const SUGGESTION_COUNT = 3;

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    user: RequestUser,
    dto: CreateBookingDto,
  ): Promise<BookingWithRoom> {
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);

    const ruleError = checkBookingTime(startAt, endAt, new Date());
    if (ruleError) {
      throw new BadRequestException(
        apiError(
          HttpStatus.BAD_REQUEST,
          ruleError,
          'Booking time breaks the rules',
        ),
      );
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          // Row lock on the room: a parallel booking of the same room waits here
          // until this transaction commits, then sees our booking in the check below.
          // Bookings of other rooms are not blocked.
          const locked = await tx.$queryRaw<
            { id: string; isActive: unknown }[]
          >`
            SELECT id, isActive FROM \`Room\` WHERE id = ${dto.roomId} FOR UPDATE`;

          if (locked.length === 0) {
            throw new NotFoundException(
              apiError(
                HttpStatus.NOT_FOUND,
                ErrorCode.ROOM_NOT_FOUND,
                'Room not found',
              ),
            );
          }
          // BOOLEAN is TINYINT(1) in MySQL; the driver may return 1/0 or true/false
          if (!Number(locked[0].isActive)) {
            throw new ConflictException(
              apiError(
                HttpStatus.CONFLICT,
                ErrorCode.ROOM_INACTIVE,
                'Room is disabled',
              ),
            );
          }

          // Same overlap rule as overlaps(): touching bookings are allowed
          const conflict = await tx.booking.findFirst({
            where: {
              roomId: dto.roomId,
              status: BookingStatus.ACTIVE,
              startAt: { lt: endAt },
              endAt: { gt: startAt },
            },
            select: { id: true },
          });
          if (conflict) throw new SlotTakenError();

          return tx.booking.create({
            data: { roomId: dto.roomId, userId: user.id, startAt, endAt },
            include: bookingInclude,
          });
        },
        // Read Committed: after waiting for the lock we read the freshest data
        { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
      );
    } catch (error) {
      if (!(error instanceof SlotTakenError)) throw error;
      const suggestions = await this.findFreeSlots(dto.roomId, startAt, endAt);
      throw new ConflictException(
        apiError(
          HttpStatus.CONFLICT,
          ErrorCode.BOOKING_CONFLICT,
          'Time slot is already taken',
          {
            suggestions,
          },
        ),
      );
    }
  }

  /**
   * Free slots of the same length on the same day, closest to the requested time.
   * Powers "This time was just taken. Nearest free: 15:00–16:00, 16:00–17:00".
   */
  async findFreeSlots(
    roomId: string,
    startAt: Date,
    endAt: Date,
  ): Promise<TimeSlot[]> {
    const day = toKyiv(startAt).date;
    const durationMinutes = (endAt.getTime() - startAt.getTime()) / 60_000;
    const dayStart = kyivToUtc(day, OPENING_MINUTES);
    const dayEnd = kyivToUtc(day, CLOSING_MINUTES);

    const busy = await this.prisma.booking.findMany({
      where: {
        roomId,
        status: BookingStatus.ACTIVE,
        startAt: { lt: dayEnd },
        endAt: { gt: dayStart },
      },
      select: { startAt: true, endAt: true },
    });

    const now = new Date();
    const free: Date[] = [];
    for (
      let minute = OPENING_MINUTES;
      minute + durationMinutes <= CLOSING_MINUTES;
      minute += BOOKING_STEP_MINUTES
    ) {
      const slotStart = kyivToUtc(day, minute);
      const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60_000);
      if (slotStart <= now) continue;
      if (busy.some((b) => overlaps(slotStart, slotEnd, b.startAt, b.endAt)))
        continue;
      free.push(slotStart);
    }

    return free
      .sort(
        (a, b) =>
          Math.abs(a.getTime() - startAt.getTime()) -
          Math.abs(b.getTime() - startAt.getTime()),
      )
      .slice(0, SUGGESTION_COUNT)
      .sort((a, b) => a.getTime() - b.getTime())
      .map((slotStart) => ({
        startAt: slotStart.toISOString(),
        endAt: new Date(
          slotStart.getTime() + durationMinutes * 60_000,
        ).toISOString(),
      }));
  }

  /** Timeline for one day or a week: active rooms as rows and their active bookings. */
  async schedule(user: RequestUser, query: ScheduleQueryDto) {
    const isAdmin = user.role === Role.ADMIN;
    const from = kyivToUtc(query.date, 0);
    const to = kyivToUtc(addDays(query.date, query.days), 0);

    const [rooms, bookings] = await Promise.all([
      this.prisma.room.findMany({
        where: { isActive: true },
        select: {
          id: true,
          nameUk: true,
          nameEn: true,
          type: true,
          capacity: true,
        },
        orderBy: [{ type: 'desc' }, { nameEn: 'asc' }],
      }),
      this.prisma.booking.findMany({
        where: {
          status: BookingStatus.ACTIVE,
          startAt: { lt: to },
          endAt: { gt: from },
        },
        select: {
          id: true,
          roomId: true,
          userId: true,
          startAt: true,
          endAt: true,
          user: { select: { name: true } },
        },
        orderBy: { startAt: 'asc' },
      }),
    ]);

    return {
      from,
      to,
      rooms,
      bookings: bookings.map((b) => ({
        id: b.id,
        roomId: b.roomId,
        startAt: b.startAt,
        endAt: b.endAt,
        isMine: b.userId === user.id,
        // Regular users see only "Busy" for other people's bookings
        ...(isAdmin ? { userName: b.user.name } : {}),
      })),
    };
  }

  async listMine(
    user: RequestUser,
    query: MyBookingsQueryDto,
  ): Promise<
    Paginated<BookingWithRoom> & { counts: Record<BookingTab, number> }
  > {
    const now = new Date();
    const where = { userId: user.id, ...tabFilter(query.tab, now) };

    const [total, items, upcoming, past, cancelled] =
      await this.prisma.$transaction([
        this.prisma.booking.count({ where }),
        this.prisma.booking.findMany({
          where,
          include: bookingInclude,
          orderBy: tabOrder(query.tab),
          ...pageArgs(query),
        }),
        // Numbers for the tab labels, e.g. "Upcoming (2)"
        this.prisma.booking.count({
          where: { userId: user.id, ...tabFilter('upcoming', now) },
        }),
        this.prisma.booking.count({
          where: { userId: user.id, ...tabFilter('past', now) },
        }),
        this.prisma.booking.count({
          where: { userId: user.id, ...tabFilter('cancelled', now) },
        }),
      ]);

    return {
      ...paginated(items, total, query),
      counts: { upcoming, past, cancelled },
    };
  }

  async listAll(
    query: AllBookingsQueryDto,
  ): Promise<Paginated<BookingWithUser>> {
    const where: Prisma.BookingWhereInput = {
      ...(query.tab ? tabFilter(query.tab, new Date()) : {}),
      ...(query.roomId ? { roomId: query.roomId } : {}),
      ...(query.userId ? { userId: query.userId } : {}),
    };
    const [total, items] = await this.prisma.$transaction([
      this.prisma.booking.count({ where }),
      this.prisma.booking.findMany({
        where,
        include: bookingWithUserInclude,
        orderBy: tabOrder(query.tab ?? 'upcoming'),
        ...pageArgs(query),
      }),
    ]);
    return paginated(items, total, query);
  }

  /**
   * Users cancel only their own booking and no later than 1 hour before the start.
   * Admins cancel any booking at any time (until it has ended).
   */
  async cancel(user: RequestUser, bookingId: string): Promise<BookingWithRoom> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });
    if (!booking) {
      throw new NotFoundException(
        apiError(
          HttpStatus.NOT_FOUND,
          ErrorCode.BOOKING_NOT_FOUND,
          'Booking not found',
        ),
      );
    }

    const isAdmin = user.role === Role.ADMIN;
    if (!isAdmin && booking.userId !== user.id) {
      throw new ForbiddenException(
        apiError(
          HttpStatus.FORBIDDEN,
          ErrorCode.BOOKING_NOT_OWNED,
          'This is not your booking',
        ),
      );
    }
    if (booking.status === BookingStatus.CANCELLED) throw alreadyCancelled();

    const now = new Date();
    if (booking.endAt <= now) {
      throw new ConflictException(
        apiError(
          HttpStatus.CONFLICT,
          ErrorCode.BOOKING_ALREADY_ENDED,
          'Booking has already ended',
        ),
      );
    }
    if (
      !isAdmin &&
      booking.startAt.getTime() - now.getTime() < CANCEL_DEADLINE_MS
    ) {
      throw new ConflictException(
        apiError(
          HttpStatus.CONFLICT,
          ErrorCode.BOOKING_CANCEL_TOO_LATE,
          'Bookings can be cancelled no later than 1 hour before the start',
        ),
      );
    }

    // Conditional update: a double click or two admins at once cancel only once
    const { count } = await this.prisma.booking.updateMany({
      where: { id: bookingId, status: BookingStatus.ACTIVE },
      data: { status: BookingStatus.CANCELLED, cancelledAt: now },
    });
    if (count === 0) throw alreadyCancelled();

    return this.prisma.booking.findUniqueOrThrow({
      where: { id: bookingId },
      include: bookingInclude,
    });
  }
}

/** "Upcoming" includes a booking that is happening right now. */
function tabFilter(tab: BookingTab, now: Date): Prisma.BookingWhereInput {
  switch (tab) {
    case 'upcoming':
      return { status: BookingStatus.ACTIVE, endAt: { gt: now } };
    case 'past':
      return { status: BookingStatus.ACTIVE, endAt: { lte: now } };
    case 'cancelled':
      return { status: BookingStatus.CANCELLED };
  }
}

function tabOrder(tab: BookingTab): Prisma.BookingOrderByWithRelationInput {
  switch (tab) {
    case 'upcoming':
      return { startAt: 'asc' };
    case 'past':
      return { startAt: 'desc' };
    case 'cancelled':
      return { cancelledAt: 'desc' };
  }
}

function alreadyCancelled() {
  return new ConflictException(
    apiError(
      HttpStatus.CONFLICT,
      ErrorCode.BOOKING_ALREADY_CANCELLED,
      'Booking is already cancelled',
    ),
  );
}
