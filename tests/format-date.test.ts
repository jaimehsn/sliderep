import { describe, expect, it } from 'vitest';

import { formatSessionDate } from '@/components/format-date';

// Built from local-time parts, so the expected text doesn't depend on the time zone.
const local = (y: number, m: number, d: number, h: number, min: number) => new Date(y, m, d, h, min).getTime();

describe('formatSessionDate', () => {
  it('reads month, day, year and a 24-hour time', () => {
    expect(formatSessionDate(local(2026, 9, 15, 9, 41))).toBe('Oct 15, 2026 · 09:41');
  });

  it('keeps a single-digit day as is and pads hours and minutes', () => {
    expect(formatSessionDate(local(2026, 0, 3, 7, 5))).toBe('Jan 3, 2026 · 07:05');
  });

  it('reads an afternoon time in 24 hours', () => {
    expect(formatSessionDate(local(2026, 11, 31, 23, 59))).toBe('Dec 31, 2026 · 23:59');
  });
});
