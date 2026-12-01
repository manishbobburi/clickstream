import { api } from '@/lib/api';
import type { Project } from './types';

export async function getProjects(): Promise<Project[]> {
  return api.get<Project[]>('/projects');
}
