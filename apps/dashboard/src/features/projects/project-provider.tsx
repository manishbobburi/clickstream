import { useContext, useState, type ReactNode } from 'react';
import { createContext } from 'react';

export interface ProjectContextValue {
  activeProjectId: string | null;
  setActiveProjectId: (projectId: string | null) => void;
}

interface ProjectProviderProps {
  children: ReactNode;
}

export const ProjectContext = createContext<ProjectContextValue | null>(null);

export function ProjectProvider({ children }: ProjectProviderProps) {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  return (
    <ProjectContext.Provider value={{ activeProjectId, setActiveProjectId }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjectContext(): ProjectContextValue {
  const context = useContext(ProjectContext);

  if (!context) {
    throw new Error('useProjectContext must be used within ProjectProvider');
  }

  return context;
}
