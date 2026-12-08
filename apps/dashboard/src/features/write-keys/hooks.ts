import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { useActiveProject } from '@/features/projects/hooks';
import { getWriteKeys, createWriteKey, revokeWriteKey } from './api';
import { writeKeysQueryKeys } from './query-keys';
import type { CreateWriteKeyInput } from './types';

export function useWriteKeys() {
  const { activeProjectId } = useActiveProject();

  return useQuery({
    queryKey: writeKeysQueryKeys.list(activeProjectId ?? ''),
    queryFn: () => getWriteKeys(activeProjectId!),
    enabled: Boolean(activeProjectId),
  });
}

export function useCreateWriteKey() {
  const queryClient = useQueryClient();
  const { activeProjectId } = useActiveProject();

  return useMutation({
    mutationFn: (input: CreateWriteKeyInput) => {
      if (!activeProjectId) {
        return Promise.reject(new Error('No active project selected'));
      }
      return createWriteKey(activeProjectId, input);
    },

    onSuccess: async () => {
      if (!activeProjectId) return;
      await queryClient.invalidateQueries({
        queryKey: writeKeysQueryKeys.list(activeProjectId),
      });
    },
  });
}

export function useRevokeWriteKey() {
  const queryClient = useQueryClient();
  const { activeProjectId } = useActiveProject();

  return useMutation({
    mutationFn: (writeKeyId: string) => {
      if (!activeProjectId) {
        return Promise.reject(new Error('No active project selected'));
      }
      return revokeWriteKey(activeProjectId, writeKeyId);
    },

    onSuccess: async () => {
      if (!activeProjectId) return;
      await queryClient.invalidateQueries({
        queryKey: writeKeysQueryKeys.list(activeProjectId),
      });
    },
  });
}
