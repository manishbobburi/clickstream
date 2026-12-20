import { api, requestDownload } from '@/lib/api';
import type { EventsResponse, EventsQuery, EventResponse, ExportEventsInput } from './types';

export async function getEvents(projectId: string, filters: EventsQuery): Promise<EventsResponse> {
  return api.get<EventsResponse>(`/projects/${projectId}/events`, {
    params: {
      ...filters,
      from: filters.from?.toISOString(),
      to: filters.to?.toISOString(),
      ...(filters.event?.length && { event: filters.event.join(',') }),
    },
  });
}

export async function getEvent(projectId: string, eventId: string): Promise<EventResponse> {
  return api.get<EventResponse>(`/projects/${projectId}/events/${eventId}`);
}

export async function exportEvents(
  projectId: string,
  input: ExportEventsInput
): Promise<{ blob: Blob; filename?: string }> {
  return requestDownload({
    method: 'POST',
    url: `/projects/${projectId}/export/events`,
    data: input,
    timeout: 60000,
  });
}
