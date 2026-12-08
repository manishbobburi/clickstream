export const writeKeysQueryKeys = {
  all: ['write-keys'] as const,
  list: (projectId: string) => [...writeKeysQueryKeys.all, projectId, 'list'] as const,
};
