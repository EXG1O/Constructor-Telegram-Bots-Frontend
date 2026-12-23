import { create } from 'zustand';

export interface StateParams {
  id: number | null;
  action: 'add' | 'edit';
  isShow: boolean;
  usedStorageSize: number;
}

export interface StateActions {
  showOffcanvas: (id?: number) => void;
  hideOffcanvas: () => void;

  setUsedStorageSize: (size: ((prev: number) => number) | number) => void;
}

export type State = StateParams & StateActions;

export const useInvoiceOffcanvasStore = create<State>()((set) => ({
  id: null,
  action: 'add',
  isShow: false,
  usedStorageSize: 0,

  showOffcanvas: (id) =>
    set({ id: id ?? null, action: id ? 'edit' : 'add', isShow: true }),
  hideOffcanvas: () => set({ id: null, isShow: false }),

  setUsedStorageSize: (size) =>
    set((state) => ({
      usedStorageSize: typeof size === 'function' ? size(state.usedStorageSize) : size,
    })),
}));
