import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ingestionService, eventService } from '../services/index.js';
import { AppError } from '../error/index.js';
import successResponse from '../utils/common/success-response.js';

function getProjectId(req: Request): string {
  const projectId = Array.isArray(req.params.projectId)
    ? req.params.projectId[0]
    : req.params.projectId;

  if (!projectId) {
    throw new AppError('Project ID is required', StatusCodes.BAD_REQUEST, 'INVALID_PROJECT_ID');
  }

  return projectId;
}

async function ingestEvents(req: Request, res: Response) {
  const writeKey = req.body.write_key;
  const origin = req.headers.origin!;

  if (!writeKey) {
    throw new AppError('Write key is missing.', StatusCodes.BAD_REQUEST, 'WRITE_KEY_NOT_FOUND');
  }

  await ingestionService.ingest(writeKey, origin, req.body.batch);

  return res.status(StatusCodes.OK).send('OK');
}

async function getEvents(req: Request, res: Response) {
  const projectId = getProjectId(req);

  const events = await eventService.getEvents(projectId, req.query);

  return res.status(StatusCodes.OK).json(successResponse(events));
}

async function getEventByEventId(req: Request, res: Response) {
  const projectId = getProjectId(req);
  const eventId = Array.isArray(req.params.eventId) ? req.params.eventId[0] : req.params.eventId;

  const event = await eventService.getEventByEventId(projectId, eventId);

  return res.status(StatusCodes.OK).json(successResponse(event));
}

export { ingestEvents, getEvents, getEventByEventId };
