import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { projectService } from '../services/index.js';
import successResponse from '../utils/common/success-response.js';

async function getProjectsByUserId(req: Request, res: Response) {
  const user = req.user!;
  const userId = user.sub;

  const projects = await projectService.getProjectsByUserId(userId);

  return res.status(StatusCodes.OK).json(successResponse(projects));
}

export { getProjectsByUserId };
