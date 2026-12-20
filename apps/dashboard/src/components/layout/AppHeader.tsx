import { matchPath, useLocation } from 'react-router-dom';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { navigation } from '@/router/navigation';
import { useHeaderSlot } from './HeaderSlot';

export function AppHeader() {
  const location = useLocation();
  const { setSlot } = useHeaderSlot();

  const activeNavItem = navigation.find(
    (item) =>
      matchPath({ path: `/projects/:projectId/${item.path}`, end: true }, location.pathname) ||
      matchPath({ path: `/${item.path}`, end: true }, location.pathname)
  );
  const pageTitle = activeNavItem?.title ?? 'Dashboard';

  return (
    <header className="flex min-h-14 items-center gap-2 border-b px-4 md:px-6">
      <SidebarTrigger className="md:hidden" />
      <h1 className="shrink-0 text-lg font-semibold">{pageTitle}</h1>

      <div ref={setSlot} className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2" />
    </header>
  );
}
