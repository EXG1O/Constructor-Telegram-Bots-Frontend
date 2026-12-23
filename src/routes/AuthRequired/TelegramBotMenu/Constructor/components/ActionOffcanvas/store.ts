import { create } from 'zustand';

export interface StateParams {
  id: number | null;
  objectAction: 'add' | 'edit';
  isShow: boolean;
}

export interface StateActions {
  showOffcanvas: (id?: number) => void;
  hideOffcanvas: () => void;
}

export type State = StateParams & StateActions;

export const useActionOffcanvasStore = create<State>()((set) => ({
  id: null,
  objectAction: 'add',
  isShow: false,

  showOffcanvas: (id) =>
    set({ id: id ?? null, objectAction: id ? 'edit' : 'add', isShow: true }),
  hideOffcanvas: () => set({ id: null, isShow: false }),
}));
