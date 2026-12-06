import { z } from 'zod';

export const CreateProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Project name is required')
    .max(100, 'Project name must be 100 characters or less'),

  description: z
    .string()
    .trim()
    .max(255, 'Project description must be 255 characters or less')
    .optional(),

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
      'Enter a valid HTTP or HTTPS URL'
    )
    .optional(),
});
