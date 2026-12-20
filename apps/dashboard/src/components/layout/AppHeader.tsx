import { useState } from 'react';
import { matchPath, useLocation } from 'react-router-dom';
import { FileDown, PlusIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { DateRangeSelector } from '@/features/analytics/date-range';
import { ExportEventsDialog } from '@/features/events/components/ExportEventsDialog';
import { useActiveProject } from '@/features/projects/hooks';
import { CreateWriteKeyDialog } from '@/features/write-keys/components/CreateWriteKeyDialog';
import { navigation } from '@/router/navigation';

export function AppHeader() {
  const location = useLocation();
  const { activeProject } = useActiveProject();
  const activeNavItem = navigation.find(
    (item) =>
      matchPath({ path: `/projects/:projectId/${item.path}`, end: true }, location.pathname) ||
      matchPath({ path: `/${item.path}`, end: true }, location.pathname)
  );
  const pageTitle = activeNavItem ? activeNavItem.title : 'Dashboard';
  const header = activeProject ? activeNavItem?.header : undefined;
  const [createWriteKeyOpen, setCreateWriteKeyOpen] = useState(false);
  const [exportEventsOpen, setExportEventsOpen] = useState(false);

  return (
    <header className="flex h-14 items-center border-b px-6">
      <SidebarTrigger className="md:hidden" />

      <h1 className="ml-4 text-lg font-semibold md:ml-0">{pageTitle}</h1>

      <div className="ml-auto space-x-2">
        {header?.dateFilter && <DateRangeSelector />}

        {header?.writeKeyButton && (
          <>
            <Button className="cursor-pointer" onClick={() => setCreateWriteKeyOpen(true)}>
              <PlusIcon />
              Write Key
            </Button>

            <CreateWriteKeyDialog open={createWriteKeyOpen} onOpenChange={setCreateWriteKeyOpen} />
          </>
        )}

        {header?.eventExportButton && (
          <>
            <DateRangeSelector />
            <Button className="cursor-pointer" onClick={() => setExportEventsOpen(true)}>
              <FileDown />
              Export
            </Button>

            <ExportEventsDialog open={exportEventsOpen} onOpenChange={setExportEventsOpen} />
          </>
        )}
      </div>
    </header>
  );
}
