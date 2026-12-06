import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-provider';
import { createProject, getProjects, uploadProjectLogo } from './api';
import { useProjectContext } from './project-provider';
import type { CreateProjectPayload, CreateProjectResult } from './types';

export function useProjects() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
    enabled: isAuthenticated,
  });
}

export function useActiveProject() {
  const { activeProjectId, setActiveProjectId } = useProjectContext();
  const { data: projects = [], isPending, isError, error, refetch } = useProjects();

  const activeProject =
    projects.find((project) => project.id === activeProjectId) ?? projects[0] ?? null;

  return {
    projects,
    activeProject,
    activeProjectId: activeProject?.id ?? null,
    setActiveProjectId,
    isPending,
    isError,
    error,
    refetch,
  };
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const { setActiveProjectId } = useProjectContext();

  return useMutation({
    mutationFn: async ({
      logo,
      ...projectInput
    }: CreateProjectPayload): Promise<CreateProjectResult> => {
      const project = await createProject(projectInput);

      if (!logo) {
        return { project, logoUploadFailed: false };
      }

      try {
        const { objectKey } = await uploadProjectLogo(project.id, logo);
        return {
          project: { ...project, logoAsset: { objectKey } },
          logoUploadFailed: false,
        };
      } catch {
        return { project, logoUploadFailed: true };
      }
    },

    onSuccess: async ({ project }) => {
      await queryClient.invalidateQueries({
        queryKey: ['projects'],
      });
      setActiveProjectId(project.id);
    },
  });
}
