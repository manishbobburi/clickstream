import {
  OverviewFilters,
  PeriodTotals,
  OverviewTotals,
  EventsTimeseriesFilters,
  EventsTimeseriesPoint,
  Granularity,
  BreakdownQuery,
  TopEventsQuery,
  TopPagesQuery,
  TimeseriesFilters,
  TimeseriesPoint,
  EXCLUDED_TOP_EVENTS,
  MAX_TOP_EVENTS,
  MAX_TOP_PAGES,
  MAX_BREAKDOWN_ROWS,
  UNKNOWN_LABEL,
  BreakdownDimension,
  BreakdownResult,
  ReferrerGroupsResult,
} from '@click-stream/shared';
import { prisma, Prisma } from '../client.js';

const EMPTY_TOTALS: PeriodTotals = {
  visitors: 0,
  sessions: 0,
  pageviews: 0,
  bouncedSessions: 0,
  avgDurationS: 0,
};

const DIMENSION_COLUMNS: Record<Exclude<BreakdownDimension, 'referrer'>, Prisma.Sql> = {
  browser: Prisma.sql`browser_name`,
  device: Prisma.sql`device_type`,
  os: Prisma.sql`os_name`,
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

  async getBreakdown(query: BreakdownQuery): Promise<BreakdownResult> {
    const { projectId, from, to } = query;
    const dimension = query.dimension as Exclude<BreakdownDimension, 'referrer'>;
    const column = DIMENSION_COLUMNS[dimension];

    const rows = await prisma.$queryRaw<
      { label: string | null; visitors: number; total_visitors: number }[]
    >(Prisma.sql`
    WITH scoped AS (
      SELECT anon_id, NULLIF(${column}, '') AS label
      FROM events
      WHERE project_id = ${projectId}
        AND timestamp >= ${from}
        AND timestamp <  ${to}
    ),
    totals AS (
      SELECT COUNT(DISTINCT anon_id)::int AS total_visitors FROM scoped
    )
    SELECT
      s.label,
      COUNT(DISTINCT s.anon_id)::int AS visitors,
      MAX(t.total_visitors)          AS total_visitors
    FROM scoped s
    CROSS JOIN totals t
    GROUP BY s.label
    ORDER BY visitors DESC, s.label ASC NULLS LAST
    LIMIT ${MAX_BREAKDOWN_ROWS}
  `);

    return {
      rows: rows.map((r) => ({ label: r.label ?? UNKNOWN_LABEL, visitors: r.visitors })),
      totalVisitors: rows[0]?.total_visitors ?? 0,
    };
  }

  async getReferrerGroups(query: BreakdownQuery): Promise<ReferrerGroupsResult> {
    const { projectId, from, to } = query;

    // Character classes like [.] avoid backslashes, which a tagged template would mangle.
    const rows = await prisma.$queryRaw<
      {
        host: string | null;
        utm_source: string | null;
        utm_medium: string | null;
        ref_tag: string | null;
        visitors: number;
      }[]
    >(Prisma.sql`
    WITH first_touch AS (
      SELECT DISTINCT ON (anon_id) anon_id, referrer, page_url
      FROM events
      WHERE project_id = ${projectId}
        AND timestamp >= ${from}
        AND timestamp <  ${to}
      ORDER BY anon_id, timestamp ASC, id ASC
    ),
    parsed AS (
      SELECT
        lower(regexp_replace(
          substring(referrer FROM '^[a-zA-Z][a-zA-Z0-9+.-]*://([^/:?#]+)'), '^www[.]', '')) AS ref_host,
        lower(regexp_replace(
          substring(page_url FROM '^[a-zA-Z][a-zA-Z0-9+.-]*://([^/:?#]+)'), '^www[.]', '')) AS page_host,
        substring(page_url FROM '[?&]utm_source=([^&#]*)') AS utm_source,
        substring(page_url FROM '[?&]utm_medium=([^&#]*)') AS utm_medium,
        substring(page_url FROM '[?&]ref=([^&#]*)')        AS ref_tag
      FROM first_touch
    )
    SELECT
      -- A referrer on the site's own host is internal navigation, so it counts as direct.
      NULLIF(CASE WHEN ref_host = page_host THEN NULL ELSE ref_host END, '') AS host,
      utm_source, utm_medium, ref_tag,
      COUNT(*)::int AS visitors
    FROM parsed
    GROUP BY 1, 2, 3, 4
  `);

    return {
      groups: rows.map((r) => ({
        host: r.host,
        utmSource: r.utm_source,
        utmMedium: r.utm_medium,
        ref: r.ref_tag,
        visitors: r.visitors,
      })),
      // Each visitor appears in exactly one group, so this is the true distinct total.
      totalVisitors: rows.reduce((sum, r) => sum + r.visitors, 0),
    };
  }

  async getTopEvents(query: TopEventsQuery) {
    const { projectId, from, to } = query;

    const rows = await prisma.$queryRaw<
      { event: string; count: number; visitors: number; total_events: number }[]
    >(Prisma.sql`
        WITH grouped AS (
          SELECT
            event,
            COUNT(*)                     AS count,
            COUNT(DISTINCT anon_id)      AS visitors
          FROM events
          WHERE project_id = ${projectId}
            AND timestamp >= ${from}
            AND timestamp <  ${to}
            AND event NOT IN (${Prisma.join([...EXCLUDED_TOP_EVENTS])})
          GROUP BY event
        )
        SELECT
          event,
          count::int                       AS count,
          visitors::int                    AS visitors,
          (SUM(count) OVER ())::int        AS total_events
        FROM grouped
        ORDER BY count DESC, event ASC
        LIMIT ${MAX_TOP_EVENTS}
      `);

    return {
      rows: rows.map(({ event, count, visitors }) => ({ event, count, visitors })),
      totalEvents: rows[0]?.total_events ?? 0,
    };
  }

  async getTopPages(query: TopPagesQuery) {
    const { projectId, from, to } = query;

    const rows = await prisma.$queryRaw<
      { page: string; count: number; visitors: number; total_page_views: number }[]
    >(Prisma.sql`
        WITH grouped AS (
          SELECT
            page_path                AS page,
            COUNT(*)                 AS count,
            COUNT(DISTINCT anon_id)  AS visitors
          FROM events
          WHERE project_id = ${projectId}
            AND timestamp >= ${from}
            AND timestamp <  ${to}
            AND event = 'page_viewed'
            AND page_path IS NOT NULL
            AND page_path <> ''
          GROUP BY page_path
        )
        SELECT
          page,
          count::int                  AS count,
          visitors::int               AS visitors,
          (SUM(count) OVER ())::int   AS total_page_views
        FROM grouped
        ORDER BY count DESC, page ASC
        LIMIT ${MAX_TOP_PAGES}
      `);

    return {
      rows: rows.map(({ page, count, visitors }) => ({ page, count, visitors })),
      totalPageViews: rows[0]?.total_page_views ?? 0,
    };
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
