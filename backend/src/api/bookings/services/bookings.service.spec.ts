import { ConflictException, ForbiddenException } from '@nestjs/common';
import { BookingStatus, Role } from '../../../generated/prisma/client.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

const HOUR = 60 * 60 * 1000;

function setup(booking: Record<string, unknown>) {
  const prismaBooking = {
    findUnique: vi.fn().mockResolvedValue(booking),
    updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    findUniqueOrThrow: vi
      .fn()
      .mockResolvedValue({ ...booking, status: BookingStatus.CANCELLED }),
  };
  const service = new BookingsService({
    booking: prismaBooking,
  } as unknown as PrismaService);
  return { service, prismaBooking };
}

function bookingOf(userId: string, startsInMs: number) {
  const startAt = new Date(Date.now() + startsInMs);
  return {
    id: 'b1',
    userId,
    status: BookingStatus.ACTIVE,
    startAt,
    endAt: new Date(startAt.getTime() + HOUR),
  };
}

const owner = { id: 'owner', role: Role.USER };
const stranger = { id: 'stranger', role: Role.USER };
const admin = { id: 'admin', role: Role.ADMIN };

describe('BookingsService.cancel', () => {
  it("does not let a user cancel someone else's booking", async () => {
    const { service, prismaBooking } = setup(bookingOf(owner.id, 5 * HOUR));

    await expect(service.cancel(stranger, 'b1')).rejects.toThrow(
      ForbiddenException,
    );
    expect(prismaBooking.updateMany).not.toHaveBeenCalled();
  });

  it('lets the owner cancel more than 1 hour before the start', async () => {
    const { service, prismaBooking } = setup(bookingOf(owner.id, 2 * HOUR));

    await service.cancel(owner, 'b1');
    expect(prismaBooking.updateMany).toHaveBeenCalledWith({
      where: { id: 'b1', status: BookingStatus.ACTIVE },
      data: { status: BookingStatus.CANCELLED, cancelledAt: expect.any(Date) },
    });
  });

  it('does not let the owner cancel less than 1 hour before the start', async () => {
    const { service } = setup(bookingOf(owner.id, 30 * 60 * 1000));

    await expect(service.cancel(owner, 'b1')).rejects.toThrow(
      ConflictException,
    );
  });

  it("lets an admin cancel anyone's booking even right before the start", async () => {
    const { service, prismaBooking } = setup(
      bookingOf(owner.id, 10 * 60 * 1000),
    );

    await service.cancel(admin, 'b1');
    expect(prismaBooking.updateMany).toHaveBeenCalled();
  });
});
