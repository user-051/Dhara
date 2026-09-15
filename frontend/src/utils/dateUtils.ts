/**
 * Centralized Demo Date & Time utility for DHARA Agromet Intelligence.
 * Ensures 100% chronological consistency across all dashboard views, forecast models, and advisories.
 */

export const DEMO_DATE_ISO = '2026-09-15';
export const DEMO_DATE_FORMATTED = 'September 15, 2026';
export const DEMO_TIME_STR = '22:10:09 IST';

export const DEMO_FORECAST_DAYS = [
  { day: 'Today', date: 'Sep 15', fullDate: '2026-09-15' },
  { day: 'Wed', date: 'Sep 16', fullDate: '2026-09-16' },
  { day: 'Thu', date: 'Sep 17', fullDate: '2026-09-17' },
  { day: 'Fri', date: 'Sep 18', fullDate: '2026-09-18' },
  { day: 'Sat', date: 'Sep 19', fullDate: '2026-09-19' },
  { day: 'Sun', date: 'Sep 20', fullDate: '2026-09-20' },
  { day: 'Mon', date: 'Sep 21', fullDate: '2026-09-21' },
];

export function getFormattedDemoDate(): string {
  return DEMO_DATE_FORMATTED;
}
