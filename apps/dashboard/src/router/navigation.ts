import { Activity, KeyRound, LayoutDashboard } from 'lucide-react';

export const navigation = [
  {
    title: 'Dashboard',
    path: 'dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Events',
    path: 'events',
    icon: Activity,
  },
  {
    title: 'Write Keys',
    path: 'write-keys',
    icon: KeyRound,
  },
] as const;

export type NavPath = (typeof navigation)[number]['path'];

export function getProjectRoute(projectId: string, path: NavPath = 'dashboard'): string {
  return `/projects/${projectId}/${path}`;
}
