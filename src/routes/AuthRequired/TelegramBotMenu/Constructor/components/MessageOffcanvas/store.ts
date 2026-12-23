import { create } from 'zustand';

import {
  createImagesBlockSlice,
  type ImagesBlockSlice,
} from './components/ImagesBlock/store';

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

export type State = StateParams & StateActions & ImagesBlockSlice;

export const useMessageOffcanvasStore = create<State>((set, get, api) => ({
  id: null,
  action: 'add',
  isShow: false,
  usedStorageSize: 0,

  ...createImagesBlockSlice(set, get, api),

  showOffcanvas: (id) =>
    set({
      ...api.getInitialState(),
      id: id ?? null,
      action: id ? 'edit' : 'add',
      isShow: true,
    }),
  hideOffcanvas: () => set({ id: null, isShow: false }),

  setUsedStorageSize: (size) =>
    set((state) => ({
      usedStorageSize: typeof size === 'function' ? size(state.usedStorageSize) : size,
    })),
}));
