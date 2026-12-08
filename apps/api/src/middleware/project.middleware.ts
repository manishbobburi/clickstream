import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { z } from 'zod';

import { projectRepository } from '@click-stream/db';

import { AppError } from '../error/index.js';

const projectIdSchema = z.uuid('Invalid project ID');

async function requireProjectAccess(req: Request, _res: Response, next: NextFunction) {
  const userId = req.user?.sub;

  if (!userId) {
    throw new AppError(
      'Authentication is required to access this resource.',
      StatusCodes.UNAUTHORIZED,
      'UNAUTHORIZED'
    );
  }

  const rawProjectId = Array.isArray(req.params.projectId)
    ? req.params.projectId[0]
    : req.params.projectId;

  const parsed = projectIdSchema.safeParse(rawProjectId);

  if (!parsed.success) {
    throw new AppError('Invalid project ID', StatusCodes.BAD_REQUEST, 'INVALID_PROJECT_ID');
  }

  const project = await projectRepository.findById(parsed.data);

  if (!project || project.userId !== userId) {
    throw new AppError('Project not found', StatusCodes.NOT_FOUND, 'PROJECT_NOT_FOUND');
  }

  return next();
}

export { requireProjectAccess };
