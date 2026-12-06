import { AlertCircle, ChevronsUpDown, Plus, RefreshCw } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { getAssetUrl } from '@/config/assets';

import { useActiveProject } from '../hooks';

interface ProjectSwitcherProps {
  onCreateProject: () => void;
}

export function ProjectSwitcher({ onCreateProject }: ProjectSwitcherProps) {
  const { projects, activeProject, setActiveProjectId, isPending, isError, refetch } =
    useActiveProject();
  const { isMobile, setOpenMobile } = useSidebar();

  if (isPending) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" className="pointer-events-none">
            <Skeleton className="size-8 shrink-0 rounded-lg" />
            <div className="grid flex-1 gap-1 group-data-[collapsible=icon]:hidden">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-14" />
            </div>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  if (isError) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            size="lg"
            tooltip="Projects unavailable. Click to retry."
            className="border bg-card text-card-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={() => void refetch()}
          >
            <AlertCircle className="size-4 shrink-0 self-start translate-y-0.5 group-data-[collapsible=icon]:self-center group-data-[collapsible=icon]:translate-y-0" />
            <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate font-medium">Projects unavailable</span>
              <span className="truncate text-xs text-muted-foreground">Click to retry</span>
            </div>
            <RefreshCw className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                tooltip={activeProject ? activeProject.name : 'Create Project'}
                className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              />
            }
          >
            {activeProject ? (
              <>
                <Avatar className="size-8 shrink-0 rounded-lg after:rounded-lg">
                  {activeProject.logoAsset?.objectKey && (
                    <AvatarImage
                      src={getAssetUrl(activeProject.logoAsset.objectKey)}
                      alt={`${activeProject.name} logo`}
                      className="rounded-lg"
                    />
                  )}
                  <AvatarFallback className="rounded-lg bg-muted font-medium text-foreground">
                    {activeProject.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-medium">{activeProject.name}</span>
                  <span className="truncate text-xs text-muted-foreground">Project</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg border border-dashed border-sidebar-border bg-transparent text-muted-foreground">
                  <Plus className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-medium">Create Project</span>
                  <span className="truncate text-xs text-muted-foreground">No projects yet</span>
                </div>
              </>
            )}
            <ChevronsUpDown className="ml-auto group-data-[collapsible=icon]:hidden" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--anchor-width) min-w-56 rounded-lg"
            align="start"
            side={isMobile ? 'bottom' : 'right'}
            sideOffset={4}
          >
            {projects.length > 0 && (
              <>
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-xs text-muted-foreground">
                    Projects
                  </DropdownMenuLabel>
                  {projects.map((project) => (
                    <DropdownMenuItem
                      key={project.id}
                      onClick={() => setActiveProjectId(project.id)}
                      className="gap-2 p-2"
                    >
                      <Avatar size="sm" className="rounded-md after:rounded-md">
                        {project.logoAsset?.objectKey && (
                          <AvatarImage
                            src={getAssetUrl(project.logoAsset.objectKey)}
                            alt={`${project.name} logo`}
                            className="rounded-md"
                          />
                        )}
                        <AvatarFallback className="rounded-md bg-muted font-medium text-foreground">
                          {project.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="truncate">{project.name}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => {
                  if (isMobile) {
                    setOpenMobile(false);
                  }
                  onCreateProject();
                }}
                className="gap-2 p-2"
              >
                <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                  <Plus className="size-4" />
                </div>
                <div className="font-medium text-muted-foreground">Create Project</div>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
