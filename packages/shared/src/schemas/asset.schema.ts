import { z } from 'zod';

import { ALLOWED_IMAGE_MIME_TYPES, AssetPurpose } from '../constants/asset.constants.js';

const allowedMimeTypes = Object.keys(ALLOWED_IMAGE_MIME_TYPES) as [
  keyof typeof ALLOWED_IMAGE_MIME_TYPES,
  ...(keyof typeof ALLOWED_IMAGE_MIME_TYPES)[],
];

export const CreateAssetUploadSchema = z.object({
  entity_type: z.enum(AssetPurpose),

  name: z
    .string()
    .trim()
    .min(1, 'Filename is required')
    .max(255, 'Filename is too long')
    .refine((name) => !/[\/\\\0]/.test(name), 'Filename cannot contain path separators'),

  size: z.number().int().positive('File size must be greater than zero'),

  type: z.enum(allowedMimeTypes, {
    message: 'Only PNG, JPEG, and WebP images are allowed',
  }),
});

export const ConfirmAssetUploadSchema = z.object({
  assetId: z.uuid('Invalid asset ID'),
});

export type CreateAssetUploadInput = z.infer<typeof CreateAssetUploadSchema>;

export type ConfirmAssetUploadInput = z.infer<typeof ConfirmAssetUploadSchema>;
