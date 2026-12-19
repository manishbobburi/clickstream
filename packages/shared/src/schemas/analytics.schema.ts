import { z } from 'zod';
import { GRANULARITIES, MAX_SERVER_BUCKETS } from '../constants/index.js';
import { estimateBuckets, isValidTimezone, normalizeTimeZone } from '../utils/index.js';

export const OptionalDateRangeSchema = z
  .object({
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
  })
  .refine(
    ({ from, to }) => {
      if (from === undefined && to === undefined) {
        return true;
      }

      if (from !== undefined && to !== undefined) {
        return from <= to;
      }

      return false;
    },
    {
      message: "Provide both 'from' and 'to', and ensure 'from' is before or equal to 'to'.",
      path: ['from'],
    }
  );

export const RequiredDateRangeSchema = z
  .object({
    from: z.coerce.date(),
    to: z.coerce.date(),
  })
  .refine(({ from, to }) => from <= to, {
    message: "'from' date must be before or equal to 'to' date",
    path: ['from'],
  });

export const GetOverviewQuerySchema = RequiredDateRangeSchema.extend({
  prevFrom: z.coerce.date().optional(),
  prevTo: z.coerce.date().optional(),
  timezone: z.string().default('UTC'),
})
  .refine((q) => (q.prevFrom === undefined) === (q.prevTo === undefined), {
    message: "Provide both 'prevFrom' and 'prevTo', or neither.",
    path: ['prevFrom'],
  })
  .refine((q) => !q.prevFrom || !q.prevTo || (q.prevFrom < q.prevTo && q.prevTo <= q.from), {
    message: 'Previous range must be valid and must not overlap the current range.',
    path: ['prevFrom'],
  })
  .transform(({ from, to, prevFrom, prevTo, timezone }) => ({
    current: { from, to },
    previous: prevFrom && prevTo ? { from: prevFrom, to: prevTo } : undefined,
    timezone,
  }));

export const BreakdownQuerySchema = RequiredDateRangeSchema.extend({
  dimension: z.enum(['device', 'browser', 'os', 'referrer', 'language']),
});

export const TopEventsQuerySchema = RequiredDateRangeSchema.extend({
  k: z.coerce.number().int().min(1).max(100).default(10),
});

export const TopPagesQuerySchema = RequiredDateRangeSchema.extend({
  k: z.coerce.number().int().min(1).max(100).default(10),
});

export const TimeseriesQuerySchema = RequiredDateRangeSchema.extend({
  granularity: z.enum(GRANULARITIES),
  timezone: z.string().default('UTC').transform(normalizeTimeZone),
})
  .refine((q) => isValidTimezone(q.timezone), { message: 'Invalid timezone', path: ['timezone'] })
  .refine((q) => estimateBuckets(q.from, q.to, q.granularity) <= MAX_SERVER_BUCKETS, {
    message: `Too many buckets for this range. Use a coarser granularity.`,
    path: ['granularity'],
  });

const eventNames = z.preprocess(
  (v) => (typeof v === 'string' ? v.split(',').filter(Boolean) : v),
  z.array(z.string().min(1).max(128)).max(20).optional()
);

export const EventsTimeseriesQuerySchema = RequiredDateRangeSchema.extend({
  granularity: z.enum(GRANULARITIES),
  timezone: z.string().default('UTC').transform(normalizeTimeZone),
  events: eventNames,
})
  .refine((q) => isValidTimezone(q.timezone), { message: 'Invalid timezone', path: ['timezone'] })
  .refine((q) => estimateBuckets(q.from, q.to, q.granularity) <= MAX_SERVER_BUCKETS, {
    message: `Too many buckets for this range. Use a coarser granularity.`,
    path: ['granularity'],
  });

export type TimeseriesQuery = z.infer<typeof TimeseriesQuerySchema>;

export type EventsTimeseriesQuery = z.infer<typeof EventsTimeseriesQuerySchema>;
