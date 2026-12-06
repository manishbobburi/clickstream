import { z } from 'zod';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ASSET_UPLOAD_LIMITS,
  AssetPurpose,
  type AllowedImageMimeType,
} from '@click-stream/shared';

export const MAX_PROJECT_LOGO_BYTES = ASSET_UPLOAD_LIMITS[AssetPurpose.PROJECT_LOGO];
export const ACCEPTED_PROJECT_LOGO_TYPES = Object.keys(
  ALLOWED_IMAGE_MIME_TYPES
) as AllowedImageMimeType[];

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Project name is required')
    .max(100, 'Project name must be 100 characters or less'),

  websiteUrl: z
    .string()
    .trim()
    .max(255, 'Website URL must be 255 characters or less')
    .refine(
      (value) =>
        value === '' ||
        z
          .url({
            protocol: /^https?$/,
            hostname: z.regexes.hostname,
          })
          .safeParse(value).success,
      'Enter a valid HTTP or HTTPS URL, such as https://mysite.com'
    ),

  description: z.string().trim().max(255, 'Project description must be 255 characters or less'),

  logo: z
    .custom<File | null>((value) => value === null || value instanceof File)
    .refine(
      (file) => !file || ACCEPTED_PROJECT_LOGO_TYPES.includes(file.type as AllowedImageMimeType),
      'Logo must be a PNG, JPG, or WEBP image'
    )
    .refine((file) => !file || file.size <= MAX_PROJECT_LOGO_BYTES, 'Logo must be 2MB or smaller'),
});

export type CreateProjectFormValues = z.infer<typeof createProjectSchema>;
