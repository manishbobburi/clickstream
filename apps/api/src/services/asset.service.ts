import { randomUUID } from 'crypto';
import { StatusCodes } from 'http-status-codes';

import {
  ALLOWED_IMAGE_MIME_TYPES,
  ASSET_UPLOAD_LIMITS,
  PROJECT_ASSET_PURPOSES,
  USER_ASSET_PURPOSES,
} from '@click-stream/shared';
import { assetRepository, AssetOwnerType, AssetPurpose } from '@click-stream/db';

import {
  createPresignedPutUrl,
  getObjectFileType,
  getObjectMetadata,
  buildPublicUrl,
} from './storage.service.js';
import { projectRepository, AssetStatus } from '@click-stream/db';
import { AppError, mapRepositoryError } from '../error/index.js';

type InitializeUploadInput = {
  ownerType: AssetOwnerType;
  ownerId: string;
  uploadedById: string;
  purpose: AssetPurpose;
  filename: string;
  size: number;
  mimeType: string;
};

async function initializeUpload(input: InitializeUploadInput) {
  const { ownerType, ownerId, uploadedById, purpose, filename, size, mimeType } = input;

  if (
    (ownerType === AssetOwnerType.PROJECT && purpose !== AssetPurpose.PROJECT_LOGO) ||
    (ownerType === AssetOwnerType.USER && purpose !== AssetPurpose.USER_AVATAR)
  ) {
    throw new AppError('Invalid asset purpose', StatusCodes.BAD_REQUEST, 'INVALID_ASSET_PURPOSE');
  }

  if (!Object.prototype.hasOwnProperty.call(ALLOWED_IMAGE_MIME_TYPES, mimeType)) {
    throw new AppError('File type is unsupported', StatusCodes.BAD_REQUEST, 'INVALID_FILE_TYPE');
  }

  const maxSize = ASSET_UPLOAD_LIMITS[purpose];

  if (size <= 0 || size > maxSize) {
    throw new AppError('File exceeds size limit', StatusCodes.REQUEST_TOO_LONG, 'FILE_TOO_LARGE');
  }

  if (ownerType === AssetOwnerType.PROJECT) {
    // need to decide whether to create a new method for project ownership verification or continue with findProjects :)
    const project = projectRepository.findProjects({
      where: { id: ownerId, userId: uploadedById },
    });

    if (!project) {
      throw new AppError(
        'Project not found or access denied',
        StatusCodes.NOT_FOUND,
        'PROJECT_NOT_FOUND'
      );
    }
  }

  const extension = ALLOWED_IMAGE_MIME_TYPES[mimeType as keyof typeof ALLOWED_IMAGE_MIME_TYPES];

  const assetId = randomUUID();

  const objectKey = [
    'assets',
    ownerType.toLowerCase(),
    ownerId,
    purpose.toLowerCase(),
    `${assetId}.${extension}`,
  ].join('/');

  const asset = await assetRepository.createPendingAsset({
    ownerType,
    ownerId,
    uploadedById,
    purpose,
    objectKey,
    filename,
    mimeType,
    size,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
  });

  const uploadUrl = await createPresignedPutUrl({
    key: objectKey,
    contentType: mimeType,
  });

  return {
    assetId: asset.id,
    uploadUrl,
    objectKey,
  };
}

async function confirmUpload({
  assetId,
  ownerType,
  ownerId,
  uploadedById,
}: {
  assetId: string;
  ownerType: AssetOwnerType;
  ownerId: string;
  uploadedById: string;
}) {
  const asset = await assetRepository.findById(assetId);

  if (!asset) {
    throw new AppError('Asset does not exist', StatusCodes.NOT_FOUND, 'ASSET_NOT_FOUND');
  }

  if (
    asset.ownerType !== ownerType ||
    asset.ownerId !== ownerId ||
    asset.uploadedById !== uploadedById
  ) {
    throw new AppError(
      'You cannot confirm this asset',
      StatusCodes.FORBIDDEN,
      'UNAUTHORIZED_ASSET_ACCESS'
    );
  }

  if (asset.status !== AssetStatus.PENDING) {
    throw new AppError('Asset cannot be confirmed', StatusCodes.CONFLICT, 'ASSET_NOT_PENDING');
  }

  if (asset.expiresAt <= new Date()) {
    throw new AppError('Upload initialization expired', StatusCodes.GONE, 'ASSET_EXPIRED');
  }

  const metadata = await getObjectMetadata(asset.objectKey);

  if (metadata.ContentLength !== asset.size) {
    throw new AppError(
      'Uploaded file size does not match the declared size',
      StatusCodes.BAD_REQUEST,
      'UPLOAD_VERIFICATION_FAILED'
    );
  }

  if (metadata.ContentType !== asset.mimeType) {
    throw new AppError(
      'Uploaded content type does not match the declared MIME type',
      StatusCodes.BAD_REQUEST,
      'UPLOAD_VERIFICATION_FAILED'
    );
  }

  const detectedFile = await getObjectFileType(asset.objectKey);

  if (!detectedFile || detectedFile.mime !== asset.mimeType) {
    throw new AppError(
      'Uploaded file content does not match the declared file type',
      StatusCodes.BAD_REQUEST,
      'INVALID_FILE_TYPE'
    );
  }

  const allowedPurposes: AssetPurpose[] =
    ownerType === AssetOwnerType.PROJECT ? [...PROJECT_ASSET_PURPOSES] : [...USER_ASSET_PURPOSES];

  if (!allowedPurposes.includes(asset.purpose)) {
    throw new AppError(
      'Invalid asset purpose for this owner',
      StatusCodes.BAD_REQUEST,
      'INVALID_ASSET_PURPOSE'
    );
  }

  if (asset.ownerType === AssetOwnerType.PROJECT) {
    if (asset.purpose === AssetPurpose.PROJECT_LOGO) {
      try {
        await assetRepository.attachProjectLogo({
          assetId,
          projectId: ownerId,
          userId: uploadedById,
        });
      } catch (err) {
        mapRepositoryError(err);
      }
    }
  } else if (asset.ownerType === AssetOwnerType.USER) {
    if (asset.purpose === AssetPurpose.USER_AVATAR) {
      try {
        await assetRepository.attachUserAvatar({
          assetId,
          userId: uploadedById,
        });
      } catch (err) {
        mapRepositoryError(err);
      }
    }
  }

  return {
    assetId: asset.id,
    url: buildPublicUrl(asset.objectKey),
  };
}

export { initializeUpload, confirmUpload };
