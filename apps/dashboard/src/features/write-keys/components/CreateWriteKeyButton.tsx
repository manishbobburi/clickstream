import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { CreateWriteKeyDialog } from './CreateWriteKeyDialog';

export function CreateWriteKeyButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} aria-label="Create Writekey">
        <PlusIcon />
        Write Key
      </Button>
      <CreateWriteKeyDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
