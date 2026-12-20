import { HeaderActions } from '@/components/layout/HeaderSlot';
import { WriteKeysList } from '@/features/write-keys/components/WriteKeysList';
import { CreateWriteKeyButton } from '@/features/write-keys/components/CreateWriteKeyButton';

export function WriteKeysPage() {
  return (
    <>
      <HeaderActions>
        <CreateWriteKeyButton />
      </HeaderActions>

      <WriteKeysList />
    </>
  );
}
