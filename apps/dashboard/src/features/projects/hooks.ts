import { useCallback } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-provider';
import { getProjectRoute, navigation, type NavPath } from '@/router/navigation';
import { createProject, getProjects, uploadProjectLogo } from './api';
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
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: projects = [], isPending, isError, error, refetch } = useProjects();

  const activeProject = projectId
    ? (projects.find((project) => project.id === projectId) ?? null)
    : (projects[0] ?? null);

  const setActiveProjectId = useCallback(
    (nextProjectId: string | null) => {
      if (!nextProjectId) {
        navigate('/');
        return;
      }

      const currentSection: NavPath =
        navigation.find((item) => location.pathname.endsWith(`/${item.path}`))?.path ?? 'dashboard';

      navigate(getProjectRoute(nextProjectId, currentSection));
    },
    [location.pathname, navigate]
  );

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
  const navigate = useNavigate();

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
      navigate(getProjectRoute(project.id, 'dashboard'));
    },
  });
}
