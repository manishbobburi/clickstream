import { useState } from 'react';
import { FolderIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

import { CreateProjectDialog } from './CreateProjectDialog';

interface NoProjectsProps {
  title?: string;
  description?: string;
}

export function NoProjects({
  title = 'No Projects Yet',
  description = 'Create your first project to start tracking events and viewing insights.',
}: NoProjectsProps) {
  const [createProjectOpen, setCreateProjectOpen] = useState(false);

  return (
    <>
      <Empty className="h-full">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderIcon />
          </EmptyMedia>
          <EmptyTitle>{title}</EmptyTitle>
          <EmptyDescription className="max-w-sm text-pretty">{description}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="flex-row justify-center gap-2">
          <Button onClick={() => setCreateProjectOpen(true)}>Create Project</Button>
        </EmptyContent>
      </Empty>

      <CreateProjectDialog open={createProjectOpen} onOpenChange={setCreateProjectOpen} />
    </>
  );
}
