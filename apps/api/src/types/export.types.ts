import type { EventExportField } from '@click-stream/shared';

export interface EventExportQuery {
  projectId: string;
  fields: EventExportField[];
  from?: Date;
  to?: Date;
}
