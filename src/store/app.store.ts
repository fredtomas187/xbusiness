import { create } from 'zustand';

interface AppState {
  isOffline: boolean;
  pendingSyncCount: number;
  setOffline: (v: boolean) => void;
  incrementPending: () => void;
  resetPending: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  isOffline: false,
  pendingSyncCount: 0,
  setOffline: (v) => set({ isOffline: v }),
  incrementPending: () => set((s) => ({ pendingSyncCount: s.pendingSyncCount + 1 })),
  resetPending: () => set({ pendingSyncCount: 0 }),
}));
