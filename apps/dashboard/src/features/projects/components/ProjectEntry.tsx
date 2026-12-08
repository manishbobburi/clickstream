import { Navigate } from 'react-router-dom';

import { QueryError } from '@/components/common/QueryError';
import { getProjectRoute, type NavPath } from '@/router/navigation';
import { useProjects } from '../hooks';
import { NoProjects } from './NoProjects';

const NO_PROJECTS_COPY: Record<NavPath, { title: string; description: string }> = {
  dashboard: {
    title: 'No Projects Yet',
    description:
      'Create your first project to set up tracking, capture events, and unlock analytics insights.',
  },
  events: {
    title: 'No Projects Yet',
    description: 'Create a project first to start capturing and inspecting live events.',
  },
  'write-keys': {
    title: 'No Projects Yet',
    description: 'Create a project first to generate write keys and authenticate your SDK.',
  },
};

interface ProjectEntryProps {
  section?: NavPath;
}

export function ProjectEntry({ section = 'dashboard' }: ProjectEntryProps) {
  const { data: projects = [], isPending, isError, refetch } = useProjects();

  if (isPending) {
    return null;
  }

  if (isError) {
    return (
      <QueryError
        title="Unable to load projects"
        description="We couldn't load your projects."
        onRetry={refetch}
      />
    );
  }

  if (projects.length === 0) {
    const copy = NO_PROJECTS_COPY[section];
    return <NoProjects title={copy.title} description={copy.description} />;
  }

  return <Navigate to={getProjectRoute(projects[0].id, section)} replace />;
}
