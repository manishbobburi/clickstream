import {
  OverviewFilters,
  PeriodTotals,
  OverviewTotals,
  EventsTimeseriesFilters,
  EventsTimeseriesPoint,
  Granularity,
  BreakdownQuery,
  TopEventsQuery,
  TopEventRecord,
  TopPagesQuery,
  TopPageRecord,
  TimeseriesFilters,
  TimeseriesPoint,
} from '@click-stream/shared';
import { prisma, Prisma } from '../client.js';

const EMPTY_TOTALS: PeriodTotals = {
  visitors: 0,
  sessions: 0,
  pageviews: 0,
  bouncedSessions: 0,
  avgDurationS: 0,
};

class AnalyticsRepository {
  private breakdownColumns = {
    device: 'device_type',
    os: 'os_name',
    browser: 'browser_name',
    language: 'language',
    referrer: 'referrer',
  } as const;

  private bucketExpr = (granularity: Granularity, timezone: string) => {
    const local = Prisma.sql`(timestamp AT TIME ZONE 'UTC') AT TIME ZONE ${timezone}`;

    return granularity === 'week'
      ? Prisma.sql`date_trunc('week', ${local} + interval '1 day') - interval '1 day'`
      : Prisma.sql`date_trunc(${granularity}, ${local})`;
  };

  async getOverview(filters: OverviewFilters): Promise<OverviewTotals> {
    const { projectId, current, previous } = filters;
    const { from, to } = current;
    const pFrom = previous?.from ?? from;
    const pTo = previous?.to ?? from;

    const rows = await prisma.$queryRaw<
      {
        period: 'cur' | 'prev';
        sessions: number;
        pageviews: number;
        bounced_sessions: number;
        avg_duration_s: number;
        visitors: number;
      }[]
    >(Prisma.sql`
      WITH
        scoped AS (
          SELECT
            session_id, anon_id, event, timestamp,
          CASE
            WHEN timestamp >= ${from}  AND timestamp < ${to}  THEN 'cur'
            WHEN timestamp >= ${pFrom} AND timestamp < ${pTo} THEN 'prev'
          END AS period
          FROM events
          WHERE project_id = ${projectId}
            AND ((timestamp >= ${from}  AND timestamp < ${to})
            OR (timestamp >= ${pFrom} AND timestamp < ${pTo}))
        ),
        per_session AS (
          SELECT
            period, session_id,
            COUNT(*)                                      AS events,
            COUNT(*) FILTER (WHERE event = 'page_viewed') AS pageviews,
            EXTRACT(EPOCH FROM MAX(timestamp) - MIN(timestamp)) AS duration_s
          FROM scoped
          GROUP BY period, session_id
        ),
        visitors AS (
          SELECT period, COUNT(DISTINCT anon_id) AS visitors
          FROM scoped
          GROUP BY period
        )
        SELECT
          s.period,
          COUNT(*)::int                                   AS sessions,
          COALESCE(SUM(s.pageviews), 0)::int              AS pageviews,
          (COUNT(*) FILTER (WHERE s.events = 1))::int     AS bounced_sessions,
          COALESCE(AVG(s.duration_s), 0)::float8          AS avg_duration_s,
          MAX(v.visitors)::int                            AS visitors
        FROM per_session s
        JOIN visitors v USING (period)
        GROUP BY s.period
      `);

    const toTotals = (row?: (typeof rows)[number]): PeriodTotals =>
      row
        ? {
            visitors: row.visitors,
            sessions: row.sessions,
            pageviews: row.pageviews,
            bouncedSessions: row.bounced_sessions,
            avgDurationS: row.avg_duration_s,
          }
        : EMPTY_TOTALS;

    return {
      current: toTotals(rows.find((r) => r.period === 'cur')),
      previous: previous ? toTotals(rows.find((r) => r.period === 'prev')) : null,
    };
  }

  async getTimeseries(filters: TimeseriesFilters): Promise<TimeseriesPoint[]> {
    const { projectId, from, to, granularity, timezone } = filters;

    return prisma.$queryRaw<TimeseriesPoint[]>(Prisma.sql`
      WITH bucketed AS (
        SELECT
          CASE
            WHEN ${granularity} = 'week' THEN
              date_trunc('week', ((timestamp AT TIME ZONE 'UTC') AT TIME ZONE ${timezone}) + interval '1 day') - interval '1 day'
            ELSE
              date_trunc(${granularity}, (timestamp AT TIME ZONE 'UTC') AT TIME ZONE ${timezone})
          END AS bucket_local,
          anon_id,
          session_id,
          event
        FROM events
        WHERE project_id = ${projectId}
          AND timestamp >= ${from}
          AND timestamp <  ${to}
      )
      SELECT
        to_char(bucket_local, 'YYYY-MM-DD"T"HH24:MI:SS')       AS bucket,
        COUNT(DISTINCT anon_id)::int                           AS visitors,
        COUNT(DISTINCT session_id)::int                        AS sessions,
        (COUNT(*) FILTER (WHERE event = 'page_viewed'))::int   AS pageviews
      FROM bucketed
      GROUP BY bucket_local
      ORDER BY bucket_local
    `);
  }

  async getTotalEvents(filters: OverviewFilters) {
    return prisma.event.count({
      where: {
        projectId: filters.projectId,
        timestamp: {
          gte: filters.current.from,
          lt: filters.current.to,
        },
      },
    });
  }

  async getEventsTimeseries(filters: EventsTimeseriesFilters): Promise<EventsTimeseriesPoint[]> {
    const { projectId, from, to, granularity, timezone, events } = filters;

    const eventFilter = events?.length
      ? Prisma.sql`AND event IN (${Prisma.join(events)})`
      : Prisma.empty;

    return prisma.$queryRaw<EventsTimeseriesPoint[]>(Prisma.sql`
      WITH bucketed AS (
        SELECT
          ${this.bucketExpr(granularity, timezone)} AS bucket_local,
          anon_id
        FROM events
        WHERE project_id = ${projectId}
          AND timestamp >= ${from}
          AND timestamp <  ${to}
          ${eventFilter}
      )
      SELECT
        to_char(bucket_local, 'YYYY-MM-DD"T"HH24:MI:SS') AS bucket,
        COUNT(*)::int                                    AS events,
        COUNT(DISTINCT anon_id)::int                     AS visitors
      FROM bucketed
      GROUP BY bucket_local
      ORDER BY bucket_local
    `);
  }

  async getBreakdown(query: BreakdownQuery) {
    const { projectId, from, to, dimension } = query;

    const column = Prisma.raw(this.breakdownColumns[dimension]);

    return prisma.$queryRaw<
      {
        label: string;
        count: bigint;
      }[]
    >(Prisma.sql`
      SELECT ${column} AS label, COUNT(*) as count FROM events 
      WHERE project_id = ${projectId} AND timestamp >= ${from} AND timestamp < ${to} GROUP BY ${column} ORDER BY count DESC
    `);
  }

  async getTopEvents(query: TopEventsQuery) {
    const { projectId, from, to, k } = query;

    const where = Prisma.sql`
      WHERE project_id = ${projectId}
      ${from ? Prisma.sql`AND timestamp >= ${from}` : Prisma.empty}
      ${to ? Prisma.sql`AND timestamp < ${to}` : Prisma.empty}
    `;

    return await prisma.$queryRaw<TopEventRecord[]>(Prisma.sql`
      SELECT event, COUNT(*) as count FROM events ${where}
      GROUP BY event ORDER BY COUNT(*) DESC, event ASC LIMIT ${k}
    `);
  }

  async getTopPages(query: TopPagesQuery) {
    const { projectId, from, to, k } = query;

    const where = Prisma.sql`
      WHERE project_id = ${projectId}
      ${from ? Prisma.sql`AND timestamp >= ${from}` : Prisma.empty}
      ${to ? Prisma.sql`AND timestamp < ${to}` : Prisma.empty}
      AND event = 'page_viewed'
    `;

    return await prisma.$queryRaw<TopPageRecord[]>(Prisma.sql`
      SELECT page_path as page, COUNT(*) as count FROM events ${where}
      AND page_path IS NOT NULL AND page_path <> '' GROUP BY page_path ORDER BY COUNT(*) DESC, page_path ASC LIMIT ${k}
    `);
  }

  async getTotalPageViews(query: TopPagesQuery) {
    const { projectId, from, to } = query;

    return prisma.event.count({
      where: {
        projectId,
        event: 'page_viewed',
        timestamp: {
          ...(from && { gte: from }),
          ...(to && { lt: to }),
        },
        pagePath: {
          not: null,
        },
      },
    });
  }
}

export const analyticsRepository = new AnalyticsRepository();
