import { TIMEZONE_ALIASES } from '../constants/timezone.js';

export function normalizeTimeZone(tz: string): string {
  return TIMEZONE_ALIASES[tz] ?? tz;
}
