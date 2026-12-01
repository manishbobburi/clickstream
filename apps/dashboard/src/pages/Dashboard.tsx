import { QueryError } from '@/components/common/QueryError';
import { Overview } from '@/features/analytics/components/Overview';
import { EventTrend } from '@/features/analytics/components/EventTrend';
import { TopPages } from '@/features/analytics/components/TopPages';
import { TopEvents } from '@/features/analytics/components/TopEvents';
import { Breakdown } from '@/features/analytics/components/Breakdown';
import { useActiveProject } from '@/features/projects/hooks';
import { NoProjects } from '@/features/projects/components/NoProjects';

export function Dashboard() {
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
        description="Create your first project to set up tracking, capture events, and unlock analytics insights."
      />
    );
  }

  return (
    <div className="flex-col space-y-6">
      <Overview />
      <EventTrend />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3">
        <TopPages />
        <TopEvents />
        <Breakdown />
      </div>
    </div>
  );
}
