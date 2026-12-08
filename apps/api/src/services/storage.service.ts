import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { fileTypeFromBuffer } from 'file-type';

import { R2_CONFIG, r2Client } from '../config/r2.js';

async function createPresignedPutUrl(params: {
  key: string;
  contentType: string;
}): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: R2_CONFIG.bucket,
    Key: params.key,
    ContentType: params.contentType,
  });

  return getSignedUrl(r2Client, command, {
    expiresIn: R2_CONFIG.presignExpiresInSeconds,
  });
}

async function getObjectMetadata(key: string) {
  const command = new HeadObjectCommand({
    Bucket: R2_CONFIG.bucket,
    Key: key,
  });

  return r2Client.send(command);
}

async function getObjectFileType(key: string) {
  const command = new GetObjectCommand({
    Bucket: R2_CONFIG.bucket,
    Key: key,
    Range: 'bytes=0-4100',
  });

  const response = await r2Client.send(command);

  if (!response.Body) {
    throw new Error('Uploaded file has no readable content');
  }

  const bytes = await response.Body.transformToByteArray();

  return fileTypeFromBuffer(bytes);
}

async function deleteObject(key: string): Promise<void> {
  const command = new DeleteObjectCommand({
    Bucket: R2_CONFIG.bucket,
    Key: key,
  });

  await r2Client.send(command);
}

function buildPublicUrl(key: string): string {
  const encodedKey = key.split('/').map(encodeURIComponent).join('/');

  return `${R2_CONFIG.publicDomain}/${encodedKey}`;
}

export {
  createPresignedPutUrl,
  getObjectMetadata,
  buildPublicUrl,
  deleteObject,
  getObjectFileType,
};
