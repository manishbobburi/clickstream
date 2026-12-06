import type { CreateAssetUploadInput } from '@click-stream/shared';

export interface ProjectLogoAsset {
  objectKey: string;
}

export interface Project {
  id: string;
  name: string;
  websiteUrl?: string;
  description?: string;
  logoAsset?: ProjectLogoAsset | null;
  createdAt: string;
}

export interface CreateProjectInput {
  name: string;
  websiteUrl?: string;
  description?: string;
}

export interface CreateProjectPayload extends CreateProjectInput {
  logo?: File | null;
}

export interface CreateProjectResult {
  project: Project;
  logoUploadFailed: boolean;
}

export type InitializeProjectAssetInput = CreateAssetUploadInput;

export interface InitializeProjectAssetResponse {
  assetId: string;
  uploadUrl: string;
  objectKey: string;
}

export interface ConfirmProjectAssetResponse {
  assetId: string;
  url: string;
}

export interface UploadProjectLogoResult extends ConfirmProjectAssetResponse {
  objectKey: string;
}
