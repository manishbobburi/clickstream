import { api } from '@/lib/api';
import type { GetWriteKeysResponse, CreateWriteKeyInput, CreateWriteKeyResponse } from './types';

export async function getWriteKeys(projectId: string) {
  return api.get<GetWriteKeysResponse>(`/projects/${projectId}/write-keys`);
}

export async function createWriteKey(
  projectId: string,
  input: CreateWriteKeyInput
): Promise<CreateWriteKeyResponse> {
  return api.post<CreateWriteKeyResponse>(`/projects/${projectId}/write-keys`, input);
}

export async function revokeWriteKey(projectId: string, writeKeyId: string) {
  return api.post<Record<string, never>>(`/projects/${projectId}/write-keys/${writeKeyId}/revoke`);
}
