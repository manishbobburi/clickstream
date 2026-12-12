import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import type { z } from 'zod';
import {
  OverviewQuery,
  GetOverviewQuerySchema,
  EventTrendQuery,
  EventTrendQuerySchema,
  BreakdownQuery,
  BreakdownQuerySchema,
  TopEventsQuerySchema,
  TopEventsQuery,
  TopPagesQuerySchema,
  TopPagesQuery,
  TimeseriesQuerySchema,
} from '@click-stream/shared';
import { analyticsService } from '../services/index.js';
import { AppError } from '../error/index.js';
import successResponse from '../utils/common/success-response.js';

function getProjectId(req: Request): string {
  const projectId = Array.isArray(req.params.projectId)
    ? req.params.projectId[0]
    : req.params.projectId;

  if (!projectId) {
    throw new AppError('Project ID is required', StatusCodes.BAD_REQUEST, 'INVALID_QUERY');
  }

  return projectId;
}

function parseQuery<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  rawQuery: unknown
): z.infer<TSchema> {
  const result = schema.safeParse(rawQuery);

  if (!result.success) {
    throw new AppError(
      'Invalid query parameters',
      StatusCodes.BAD_REQUEST,
      'INVALID_QUERY',
      result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
    );
  }

  return result.data;
}

async function getOverview(req: Request, res: Response) {
  const projectId = getProjectId(req);
  const { current, previous } = parseQuery(GetOverviewQuerySchema, req.query);

  const query: OverviewQuery = { current, previous };
  const overview = await analyticsService.getOverview(projectId, query);

  return res.status(StatusCodes.OK).json(successResponse(overview));
}

async function getTimeseries(req: Request, res: Response) {
  const projectId = getProjectId(req);
  const query = parseQuery(TimeseriesQuerySchema, req.query);

  const timeseries = await analyticsService.getTimeseries(projectId, query);

  return res.status(StatusCodes.OK).json(successResponse(timeseries));
}

async function getEventTrend(req: Request, res: Response) {
  const projectId = getProjectId(req);
  const { from, to, interval } = parseQuery(EventTrendQuerySchema, req.query);

  const query: EventTrendQuery = {
    projectId,
    from,
    to,
    interval,
  };

  const trend = await analyticsService.getEventTrend(query);

  return res.status(StatusCodes.OK).json(successResponse(trend));
}

async function getBreakdown(req: Request, res: Response) {
  const projectId = getProjectId(req);
  const { from, to, dimension } = parseQuery(BreakdownQuerySchema, req.query);

  const query: BreakdownQuery = {
    projectId,
    from,
    to,
    dimension,
  };

  const breakdown = await analyticsService.getBreakdown(query);

  return res.status(StatusCodes.OK).json(successResponse(breakdown));
}

async function getTopEvents(req: Request, res: Response) {
  const projectId = getProjectId(req);
  const { from, to, k } = parseQuery(TopEventsQuerySchema, req.query);

  const query: TopEventsQuery = {
    projectId,
    from,
    to,
    k,
  };

  const topEvents = await analyticsService.getTopEvents(query);

  return res.status(StatusCodes.OK).json(successResponse(topEvents));
}

async function getTopPages(req: Request, res: Response) {
  const projectId = getProjectId(req);
  const { from, to, k } = parseQuery(TopPagesQuerySchema, req.query);

  const query: TopPagesQuery = {
    projectId,
    from,
    to,
    k,
  };

  const topPages = await analyticsService.getTopPages(query);

  return res.status(StatusCodes.OK).json(successResponse(topPages));
}

export { getOverview, getTimeseries, getEventTrend, getBreakdown, getTopEvents, getTopPages };
