import { ErrorCode } from '../../../common/errors/api-error.js';
import { checkBookingTime, overlaps } from './booking-rules.js';

// Winter: Kyiv is UTC+2, so 09:00 Kyiv = 07:00Z and 20:00 Kyiv = 18:00Z
const now = new Date('2026-12-10T06:00:00Z');
const at = (iso: string) => new Date(iso);

describe('checkBookingTime', () => {
  it('accepts a valid booking', () => {
    expect(
      checkBookingTime(
        at('2026-12-10T08:00:00Z'),
        at('2026-12-10T09:30:00Z'),
        now,
      ),
    ).toBeNull();
  });

  it('accepts exactly 09:00–20:00 boundaries', () => {
    expect(
      checkBookingTime(
        at('2026-12-10T07:00:00Z'),
        at('2026-12-10T07:30:00Z'),
        now,
      ),
    ).toBeNull();
    expect(
      checkBookingTime(
        at('2026-12-10T17:30:00Z'),
        at('2026-12-10T18:00:00Z'),
        now,
      ),
    ).toBeNull();
  });

  it('rejects the past', () => {
    expect(
      checkBookingTime(
        at('2026-12-10T05:30:00Z'),
        at('2026-12-10T06:30:00Z'),
        now,
      ),
    ).toBe(ErrorCode.BOOKING_IN_PAST);
  });

  it('rejects times off the 30-minute grid', () => {
    expect(
      checkBookingTime(
        at('2026-12-10T08:15:00Z'),
        at('2026-12-10T09:15:00Z'),
        now,
      ),
    ).toBe(ErrorCode.BOOKING_INVALID_STEP);
  });

  it('rejects durations under 30 minutes and over 4 hours', () => {
    expect(
      checkBookingTime(
        at('2026-12-10T08:00:00Z'),
        at('2026-12-10T08:00:00Z'),
        now,
      ),
    ).toBe(ErrorCode.BOOKING_INVALID_DURATION);
    expect(
      checkBookingTime(
        at('2026-12-10T08:00:00Z'),
        at('2026-12-10T12:30:00Z'),
        now,
      ),
    ).toBe(ErrorCode.BOOKING_INVALID_DURATION);
  });

  it('rejects bookings outside 09:00–20:00 Kyiv time', () => {
    // 08:30–09:30 Kyiv
    expect(
      checkBookingTime(
        at('2026-12-10T06:30:00Z'),
        at('2026-12-10T07:30:00Z'),
        now,
      ),
    ).toBe(ErrorCode.BOOKING_OUTSIDE_HOURS);
    // 19:30–20:30 Kyiv
    expect(
      checkBookingTime(
        at('2026-12-10T17:30:00Z'),
        at('2026-12-10T18:30:00Z'),
        now,
      ),
    ).toBe(ErrorCode.BOOKING_OUTSIDE_HOURS);
  });
});

describe('overlaps', () => {
  const ten = at('2026-12-10T08:00:00Z');
  const eleven = at('2026-12-10T09:00:00Z');
  const twelve = at('2026-12-10T10:00:00Z');

  it('treats touching bookings as not overlapping', () => {
    expect(overlaps(ten, eleven, eleven, twelve)).toBe(false);
  });

  it('detects a partial overlap', () => {
    expect(overlaps(ten, twelve, eleven, at('2026-12-10T11:00:00Z'))).toBe(
      true,
    );
  });
});
