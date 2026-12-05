import { S3Client } from '@aws-sdk/client-s3';

const requiredEnv = [
  'R2_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_BUCKET_NAME',
  'R2_PUBLIC_DOMAIN',
] as const;

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing required R2 environment variable: ${key}`);
  }
}

const publicDomain = process.env.R2_PUBLIC_DOMAIN!.replace(/\/+$/, '');

if (!publicDomain.startsWith('https://')) {
  throw new Error('R2_PUBLIC_DOMAIN must use HTTPS');
}

export const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export const R2_CONFIG = {
  bucket: process.env.R2_BUCKET_NAME!,
  publicDomain,
  presignExpiresInSeconds: 300,
} as const;
