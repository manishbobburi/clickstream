import { useState } from 'react';
import { FileDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ExportEventsDialog } from './ExportEventsDialog';

export function ExportEventsButton({ disabled }: { disabled?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        disabled={disabled}
        aria-label="Export events"
        className="max-sm:w-9 max-sm:px-0"
      >
        <FileDown />
        <span className="max-sm:sr-only">Export</span>
      </Button>
      <ExportEventsDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
