import { Outlet, useParams } from 'react-router-dom';

import { QueryError } from '@/components/common/QueryError';
import { useProjects } from '../hooks';
import { ProjectNotFound } from './ProjectNotFound';

export function ProjectRouteGuard() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data: projects = [], isPending, isError, refetch } = useProjects();

  if (isPending) {
    return null;
  }

  if (isError) {
    return (
      <div className="p-6">
        <QueryError
          title="Unable to load projects"
          description="We couldn't load your projects."
          onRetry={refetch}
        />
      </div>
    );
  }

  const projectExists = projects.some((project) => project.id === projectId);

  if (!projectExists) {
    return <ProjectNotFound />;
  }

  return <Outlet />;
}
