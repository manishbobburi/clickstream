import { Outlet } from 'react-router-dom';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';
import { HeaderSlotProvider } from './HeaderSlot';
import { useIsMobile } from '@/hooks/use-mobile';

export function AppLayout() {
  const isMobile = useIsMobile();

  return (
    <SidebarProvider open={isMobile ? undefined : true}>
      <AppSidebar />

      <SidebarInset className="min-w-0 overflow-hidden">
        <HeaderSlotProvider>
          <AppHeader />

          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </HeaderSlotProvider>
      </SidebarInset>
    </SidebarProvider>
  );
}
