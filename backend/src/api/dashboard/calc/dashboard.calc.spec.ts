import {
  dailyLoad,
  hoursWithin,
  mondayOf,
  monthStart,
} from './dashboard.calc.js';

const at = (iso: string) => new Date(iso);

describe('dashboard calculations', () => {
  it('sums only the part of each booking inside the range', () => {
    const intervals = [
      {
        startAt: at('2026-11-30T20:00:00Z'),
        endAt: at('2026-12-01T02:00:00Z'),
      }, // 2 h inside
      {
        startAt: at('2026-12-05T08:00:00Z'),
        endAt: at('2026-12-05T09:30:00Z'),
      }, // 1.5 h
    ];
    expect(
      hoursWithin(
        intervals,
        at('2026-12-01T00:00:00Z'),
        at('2027-01-01T00:00:00Z'),
      ),
    ).toBe(3.5);
  });

  it('computes daily load against 11 working hours per room', () => {
    // 2 rooms × 11 h = 22 h capacity; 11 h booked on Dec 10 (Kyiv, UTC+2)
    const intervals = [
      {
        startAt: at('2026-12-10T07:00:00Z'),
        endAt: at('2026-12-10T11:00:00Z'),
      }, // 4 h
      {
        startAt: at('2026-12-10T08:00:00Z'),
        endAt: at('2026-12-10T15:00:00Z'),
      }, // 7 h
    ];
    const [day1, day2] = dailyLoad(intervals, '2026-12-10', 2, 2);
    expect(day1).toEqual({
      date: '2026-12-10',
      bookedHours: 11,
      loadPercent: 50,
    });
    expect(day2).toEqual({
      date: '2026-12-11',
      bookedHours: 0,
      loadPercent: 0,
    });
  });

  it('finds Monday of the week', () => {
    expect(mondayOf('2026-12-10')).toBe('2026-12-07'); // Thursday
    expect(mondayOf('2026-12-13')).toBe('2026-12-07'); // Sunday
    expect(mondayOf('2026-12-07')).toBe('2026-12-07'); // Monday
  });

  it('finds month starts across the year boundary', () => {
    expect(monthStart('2026-12-10')).toBe('2026-12-01');
    expect(monthStart('2026-12-10', -1)).toBe('2026-11-01');
    expect(monthStart('2026-12-10', 1)).toBe('2027-01-01');
  });
});
