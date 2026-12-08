import type { EventsQuery } from './types';

export const eventsKeys = {
  all: ['events'] as const,

  lists: (projectId: string) => [...eventsKeys.all, projectId, 'list'] as const,

  list: (projectId: string, query: EventsQuery) => [...eventsKeys.lists(projectId), query] as const,

  details: (projectId: string) => [...eventsKeys.all, projectId, 'detail'] as const,

  detail: (projectId: string, eventId: string) =>
    [...eventsKeys.details(projectId), eventId] as const,
};
