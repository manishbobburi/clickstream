import { Activity, KeyRound, LayoutDashboard } from 'lucide-react';

export const navigation = [
  {
    title: 'Dashboard',
    path: 'dashboard',
    icon: LayoutDashboard,
    header: {
      dateFilter: true,
      writeKeyButton: false,
      eventExportButton: false,
    },
  },
  {
    title: 'Events',
    path: 'events',
    icon: Activity,
    header: {
      dateFilter: false,
      writeKeyButton: false,
      eventExportButton: true,
    },
  },
  {
    title: 'Write Keys',
    path: 'write-keys',
    icon: KeyRound,
    header: {
      dateFilter: false,
      writeKeyButton: true,
      eventExportButton: false,
    },
  },
] as const;

export type NavPath = (typeof navigation)[number]['path'];

export function getProjectRoute(projectId: string, path: NavPath = 'dashboard'): string {
  return `/projects/${projectId}/${path}`;
}
