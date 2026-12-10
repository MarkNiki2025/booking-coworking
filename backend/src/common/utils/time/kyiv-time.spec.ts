import { addDays, kyivToUtc, toKyiv } from './kyiv-time.js';

describe('kyiv-time', () => {
  it('converts Kyiv winter time (UTC+2) to UTC', () => {
    expect(kyivToUtc('2026-12-10', 9 * 60).toISOString()).toBe(
      '2026-12-10T07:00:00.000Z',
    );
  });

  it('converts Kyiv summer time (UTC+3) to UTC', () => {
    expect(kyivToUtc('2026-07-10', 9 * 60).toISOString()).toBe(
      '2026-07-10T06:00:00.000Z',
    );
  });

  it('reads Kyiv local date and minutes from a UTC instant', () => {
    expect(toKyiv(new Date('2026-12-10T22:30:00Z'))).toEqual({
      date: '2026-12-11',
      minutesOfDay: 30,
    });
  });

  it('adds days across month boundaries', () => {
    expect(addDays('2026-12-30', 7)).toBe('2027-01-06');
  });
});
