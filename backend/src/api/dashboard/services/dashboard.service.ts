import { Injectable } from '@nestjs/common';
import type { RequestUser } from '../../../common/types/auth.types.js';
import {
  addDays,
  kyivToUtc,
  toKyiv,
} from '../../../common/utils/time/kyiv-time.js';
import { BookingStatus } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import {
  dailyLoad,
  hoursWithin,
  mondayOf,
  monthStart,
} from '../calc/dashboard.calc.js';

const UPCOMING_LIMIT = 3;

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  /** Everything the "Overview" page needs in one request. */
  async get(user: RequestUser) {
    const now = new Date();
    const today = toKyiv(now).date;

    // Calendar months and the week are taken in Kyiv time, not UTC
    const thisMonth = kyivToUtc(monthStart(today), 0);
    const prevMonth = kyivToUtc(monthStart(today, -1), 0);
    const nextMonth = kyivToUtc(monthStart(today, 1), 0);
    const monday = mondayOf(today);
    const weekFrom = kyivToUtc(monday, 0);
    const weekTo = kyivToUtc(addDays(monday, 7), 0);

    const upcomingWhere = {
      userId: user.id,
      status: BookingStatus.ACTIVE,
      endAt: { gt: now },
    };

    const [activeCount, upcoming, myRecent, roomCount, busyNow, weekBookings] =
      await Promise.all([
        this.prisma.booking.count({ where: upcomingWhere }),
        this.prisma.booking.findMany({
          where: upcomingWhere,
          include: {
            room: { select: { id: true, nameUk: true, nameEn: true } },
          },
          orderBy: { startAt: 'asc' },
          take: UPCOMING_LIMIT,
        }),
        // The user's bookings of this and the previous month, for the hours tile
        this.prisma.booking.findMany({
          where: {
            userId: user.id,
            status: BookingStatus.ACTIVE,
            startAt: { lt: nextMonth },
            endAt: { gt: prevMonth },
          },
          select: { startAt: true, endAt: true },
        }),
        this.prisma.room.count({ where: { isActive: true } }),
        // Rooms occupied right now
        this.prisma.booking.findMany({
          where: {
            status: BookingStatus.ACTIVE,
            startAt: { lte: now },
            endAt: { gt: now },
            room: { isActive: true },
          },
          select: { roomId: true },
          distinct: ['roomId'],
        }),
        // All rooms this week, for the load chart
        this.prisma.booking.findMany({
          where: {
            status: BookingStatus.ACTIVE,
            startAt: { lt: weekTo },
            endAt: { gt: weekFrom },
            room: { isActive: true },
          },
          select: { startAt: true, endAt: true },
        }),
      ]);

    const hours = hoursWithin(myRecent, thisMonth, nextMonth);
    const previousMonthHours = hoursWithin(myRecent, prevMonth, thisMonth);

    return {
      activeBookings: {
        count: activeCount,
        nextStartAt: upcoming[0]?.startAt ?? null,
      },
      hoursThisMonth: {
        hours,
        previousMonthHours,
        diff: Math.round((hours - previousMonthHours) * 10) / 10,
      },
      freeNow: { free: roomCount - busyNow.length, total: roomCount },
      weeklyLoad: dailyLoad(weekBookings, monday, 7, roomCount),
      upcoming,
    };
  }
}
