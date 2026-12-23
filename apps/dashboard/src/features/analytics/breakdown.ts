import type { BreakdownDimensionPreset } from './types';
import { BREAKDOWN_DIMENSIONS } from '@click-stream/shared';

const DEFAULT_DIMENSION: BreakdownDimensionPreset = 'referrer';

export const DIMENSION_LABELS: Record<BreakdownDimensionPreset, string> = {
  referrer: 'Referrer',
  browser: 'Browser',
  device: 'Device',
  os: 'OS',
};

export const DIMENSION_OPTIONS = BREAKDOWN_DIMENSIONS.map((value) => ({
  value,
  label: DIMENSION_LABELS[value],
}));

function isValidDimension(value: string | null): value is BreakdownDimensionPreset {
  return value !== null && (BREAKDOWN_DIMENSIONS as readonly string[]).includes(value);
}

export function parseDimension(params: URLSearchParams): BreakdownDimensionPreset {
  const value = params.get('dimension');
  return isValidDimension(value) ? value : DEFAULT_DIMENSION;
}

export function setBreakdownDimension(
  params: URLSearchParams,
  dimension: BreakdownDimensionPreset
): URLSearchParams {
  const next = new URLSearchParams(params);
  next.set('dimension', dimension);
  return next;
}
