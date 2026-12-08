export enum AssetOwnerType {
  PROJECT = 'PROJECT',
  USER = 'USER',
}

export enum AssetPurpose {
  PROJECT_LOGO = 'PROJECT_LOGO',
  USER_AVATAR = 'USER_AVATAR',
}

export enum AssetStatus {
  PENDING = 'PENDING',
  ATTACHED = 'ATTACHED',
  DELETING = 'DELETING',
}

export const ALLOWED_IMAGE_MIME_TYPES = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
} as const;

export type AllowedImageMimeType = keyof typeof ALLOWED_IMAGE_MIME_TYPES;

export const ASSET_UPLOAD_LIMITS: Record<AssetPurpose, number> = {
  [AssetPurpose.PROJECT_LOGO]: 2 * 1024 * 1024,
  [AssetPurpose.USER_AVATAR]: 2 * 1024 * 1024,
};

export const PROJECT_ASSET_PURPOSES = [AssetPurpose.PROJECT_LOGO] as const;

export const USER_ASSET_PURPOSES = [AssetPurpose.USER_AVATAR] as const;
