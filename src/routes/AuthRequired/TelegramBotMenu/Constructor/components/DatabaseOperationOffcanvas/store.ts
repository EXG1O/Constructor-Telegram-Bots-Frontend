import { create } from 'zustand';

export interface StateParams {
  id: number | null;
  action: 'add' | 'edit';
  isShow: boolean;
}

export interface StateActions {
  showOffcanvas: (operationID?: number) => void;
  hideOffcanvas: () => void;
}

export type State = StateParams & StateActions;

export const useDatabaseOperationOffcanvasStore = create<State>()((set) => ({
  id: null,
  action: 'add',
  isShow: false,

  showOffcanvas: (id) =>
    set({ id: id ?? null, action: id ? 'edit' : 'add', isShow: true }),
  hideOffcanvas: () => set({ id: null, isShow: false }),
}));
