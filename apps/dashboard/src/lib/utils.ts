import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { normalizeTimeZone } from '@click-stream/shared';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const BROWSER_TIMEZONE = normalizeTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
const LOCALE = 'en-US';
const PLACEHOLDER = '—';

type MaybeNumber = number | null | undefined;

const isValid = (n: MaybeNumber): n is number => typeof n === 'number' && Number.isFinite(n);

// Intl.NumberFormat construction is the expensive part, so build each config once.
const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = JSON.stringify(options);
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE, options);
    formatterCache.set(key, formatter);
  }
  return formatter;
}

export function formatNumber(n: MaybeNumber, maxFractionDigits = 0): string {
  if (!isValid(n)) return PLACEHOLDER;
  return getFormatter({ maximumFractionDigits: maxFractionDigits }).format(n);
}

export function formatDecimal(n: MaybeNumber, digits: number): string {
  if (!isValid(n)) return PLACEHOLDER;
  return getFormatter({
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

export function formatPercent(n: MaybeNumber, maxFractionDigits = 1): string {
  if (!isValid(n)) return PLACEHOLDER;
  return `${getFormatter({ maximumFractionDigits: maxFractionDigits }).format(n)}%`;
}

export function formatCompactNumber(n: MaybeNumber): string {
  if (!isValid(n)) return PLACEHOLDER;
  return getFormatter({ notation: 'compact', maximumFractionDigits: 3 }).format(n);
}

export function formatDuration(totalSeconds: MaybeNumber): string {
  if (!isValid(totalSeconds)) return PLACEHOLDER;
  if (totalSeconds <= 0) return '0s';

  const seconds = Math.round(totalSeconds);
  if (seconds < 60) return `${seconds}s`;

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes < 60) {
    return remainingSeconds ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}
