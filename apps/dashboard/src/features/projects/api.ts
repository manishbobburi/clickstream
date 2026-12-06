import { AssetPurpose, type AllowedImageMimeType } from '@click-stream/shared';

import { api } from '@/lib/api';
import type {
  ConfirmProjectAssetResponse,
  CreateProjectInput,
  InitializeProjectAssetInput,
  InitializeProjectAssetResponse,
  Project,
  UploadProjectLogoResult,
} from './types';

export async function getProjects(): Promise<Project[]> {
  return api.get<Project[]>('/projects');
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  return api.post<Project>('/projects', input);
}

export async function initializeProjectAsset(
  projectId: string,
  input: InitializeProjectAssetInput
): Promise<InitializeProjectAssetResponse> {
  return api.post<InitializeProjectAssetResponse>(`/projects/${projectId}/assets`, input);
}

export async function uploadAssetToPresignedUrl(uploadUrl: string, file: File): Promise<void> {
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  });

  if (!response.ok) {
    throw new Error('Failed to upload project logo');
  }
}

export async function confirmProjectAsset(
  projectId: string,
  assetId: string
): Promise<ConfirmProjectAssetResponse> {
  return api.post<ConfirmProjectAssetResponse>(`/projects/${projectId}/assets/${assetId}/confirm`);
}

export async function uploadProjectLogo(
  projectId: string,
  file: File
): Promise<UploadProjectLogoResult> {
  const { assetId, uploadUrl, objectKey } = await initializeProjectAsset(projectId, {
    entity_type: AssetPurpose.PROJECT_LOGO,
    name: file.name,
    size: file.size,
    type: file.type as AllowedImageMimeType,
  });

  await uploadAssetToPresignedUrl(uploadUrl, file);

  const confirmed = await confirmProjectAsset(projectId, assetId);

  return {
    ...confirmed,
    objectKey,
  };
}
