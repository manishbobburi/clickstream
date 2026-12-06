import { useState } from 'react';

import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from '@/components/ui/sidebar';
import { CreateProjectDialog } from '@/features/projects/components/CreateProjectDialog';
import { ProjectSwitcher } from '@/features/projects/components/ProjectSwitcher';

import { NavMain } from './NavMain';
import { UserNav } from './UserNav';

export function AppSidebar() {
  const [createProjectOpen, setCreateProjectOpen] = useState(false);

  return (
    <>
      <Sidebar collapsible="icon" variant="sidebar">
        <SidebarHeader className="h-14 justify-center border-b px-2 py-0">
          <ProjectSwitcher onCreateProject={() => setCreateProjectOpen(true)} />
        </SidebarHeader>

        <SidebarContent>
          <NavMain />
        </SidebarContent>

        <SidebarFooter className="border-t">
          <UserNav />
        </SidebarFooter>
      </Sidebar>

      <CreateProjectDialog open={createProjectOpen} onOpenChange={setCreateProjectOpen} />
    </>
  );
}
