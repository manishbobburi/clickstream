import { QueryError } from '@/components/common/QueryError';
import { EventsList } from '@/features/events/components/EventList';
import { NoProjects } from '@/features/projects/components/NoProjects';
import { useActiveProject } from '@/features/projects/hooks';

export function EventsPage() {
  const { activeProject, isPending, isError, refetch } = useActiveProject();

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

  if (!activeProject) {
    return (
      <NoProjects
        title="No Projects Yet"
        description="Create a project first to start capturing and inspecting live events."
      />
    );
  }

  return <EventsList />;
}
