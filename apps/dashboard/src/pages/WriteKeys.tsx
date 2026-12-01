import { QueryError } from '@/components/common/QueryError';
import { NoProjects } from '@/features/projects/components/NoProjects';
import { useActiveProject } from '@/features/projects/hooks';
import { WriteKeysList } from '@/features/write-keys/components/WriteKeysList';

export function WriteKeysPage() {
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
        description="Create a project first to generate write keys and authenticate your SDK."
      />
    );
  }

  return <WriteKeysList />;
}
