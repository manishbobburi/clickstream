import { NavLink, useLocation } from 'react-router-dom';

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { useActiveProject } from '@/features/projects/hooks';
import { getProjectRoute, navigation } from '@/router/navigation';

export function NavMain() {
  const location = useLocation();
  const { activeProjectId } = useActiveProject();
  const { isMobile, setOpenMobile } = useSidebar();

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Platform</SidebarGroupLabel>

      <SidebarGroupContent>
        <SidebarMenu>
          {navigation.map((item) => {
            const targetUrl = activeProjectId
              ? getProjectRoute(activeProjectId, item.path)
              : `/${item.path}`;
            const isActive =
              location.pathname === targetUrl ||
              (!activeProjectId && item.path === 'dashboard' && location.pathname === '/');

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  render={<NavLink to={targetUrl} />}
                  isActive={isActive}
                  tooltip={item.title}
                  onClick={handleLinkClick}
                >
                  <item.icon />
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
