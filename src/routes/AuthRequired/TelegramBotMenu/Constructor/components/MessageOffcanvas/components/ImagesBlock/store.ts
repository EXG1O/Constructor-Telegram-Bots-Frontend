import type { StateCreator } from 'zustand';

export interface ImagesBlockSliceState {
  isImagesLoading: boolean;
}

export interface ImagesBlockSliceActions {
  setImagesLoading: (isLoading: boolean) => void;
}

export type ImagesBlockSlice = ImagesBlockSliceState & ImagesBlockSliceActions;

export const initialImagesBlockSliceState: ImagesBlockSliceState = {
  isImagesLoading: false,
};

export const createImagesBlockSlice: StateCreator<ImagesBlockSlice, [], []> = (
  set,
) => ({
  ...initialImagesBlockSliceState,

  setImagesLoading: (isLoading) => set({ isImagesLoading: isLoading }),
});
