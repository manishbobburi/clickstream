import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { AssetOwnerType, AssetPurpose } from '@click-stream/db';
import { CreateAssetUploadSchema, CreateProjectSchema } from '@click-stream/shared';

import { projectService, assetService } from '../services/index.js';
import successResponse from '../utils/common/success-response.js';
import { AppError } from '../error/index.js';

async function getProjectsByUserId(req: Request, res: Response) {
  const user = req.user!;
  const userId = user.sub;

  const projects = await projectService.getProjectsByUserId(userId);

  return res.status(StatusCodes.OK).json(successResponse(projects));
}

async function createProject(req: Request, res: Response) {
  const user = req.user!;
  const userId = user.sub;

  const body = CreateProjectSchema.safeParse(req.body);

  if (!body.success) {
    throw new AppError(
      'Invalid req body',
      StatusCodes.BAD_REQUEST,
      'INVALID_REQ_BODY',
      body.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
    );
  }

  const { name, description, websiteUrl } = body.data;

  const project = await projectService.createProject({
    name,
    description: description || null,
    websiteUrl: websiteUrl || null,
    userId,
  });

  return res.status(StatusCodes.CREATED).json(successResponse(project));
}

async function initializeProjectAsset(req: Request, res: Response) {
  const user = req.user!;
  const userId = user.sub;
  const allowedProjectPurposes: AssetPurpose[] = [AssetPurpose.PROJECT_LOGO];
  const ownerId = Array.isArray(req.params.projectId)
    ? req.params.projectId[0]
    : req.params.projectId;

  const body = CreateAssetUploadSchema.safeParse(req.body);

  if (!body.success) {
    throw new AppError(
      'Invalid req body',
      StatusCodes.BAD_REQUEST,
      'INVALID_REQ_BODY',
      body.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
    );
  }

  const { entity_type, name: filename, size, type: mimeType } = body.data;

  if (!allowedProjectPurposes.includes(entity_type)) {
    throw new AppError('Invalid asset entity type', StatusCodes.BAD_REQUEST);
  }

  const result = await assetService.initializeUpload({
    ownerType: AssetOwnerType.PROJECT,
    ownerId,
    uploadedById: userId,
    purpose: entity_type,
    filename,
    size,
    mimeType,
  });

  return res.status(StatusCodes.OK).json(successResponse(result));
}

async function confirmProjectAsset(req: Request, res: Response) {
  const user = req.user!;
  const userId = user.sub;
  const assetId = Array.isArray(req.params.assetId) ? req.params.assetId[0] : req.params.assetId;
  const ownerId = Array.isArray(req.params.projectId)
    ? req.params.projectId[0]
    : req.params.projectId;

  const result = await assetService.confirmUpload({
    assetId,
    ownerType: AssetOwnerType.PROJECT,
    ownerId,
    uploadedById: userId,
  });

  return res.status(StatusCodes.OK).json(successResponse(result));
}

export { getProjectsByUserId, createProject, initializeProjectAsset, confirmProjectAsset };
