import { createContext, useContext, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const HeaderSlotContext = createContext<{
  slot: HTMLElement | null;
  setSlot: (el: HTMLElement | null) => void;
} | null>(null);

export function HeaderSlotProvider({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  return (
    <HeaderSlotContext.Provider value={{ slot, setSlot }}>{children}</HeaderSlotContext.Provider>
  );
}

export function useHeaderSlot() {
  const ctx = useContext(HeaderSlotContext);
  if (!ctx) throw new Error('useHeaderSlot must be used inside HeaderSlotProvider');
  return ctx;
}

export function HeaderActions({ children }: { children: ReactNode }) {
  const { slot } = useHeaderSlot();
  return slot ? createPortal(children, slot) : null;
}
