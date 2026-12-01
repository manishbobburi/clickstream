import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-provider';
import { getProjects } from './api';
import { useProjectContext } from './project-provider';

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
