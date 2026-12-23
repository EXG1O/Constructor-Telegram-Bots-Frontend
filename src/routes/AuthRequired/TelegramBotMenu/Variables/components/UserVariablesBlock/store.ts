import { create } from 'zustand';

export interface StateParams {
  offset: number;
  search: string | null;
}

export interface StateActions {
  setOffset: (offset: number) => void;
  setSearch: (search: string | null) => void;
}

export type State = StateParams & StateActions;

export const useUserVariablesStore = create<State>((set) => ({
  offset: 0,
  search: null,

  setOffset: (offset) => set({ offset }),
  setSearch: (search) => set({ offset: 0, search }),
}));
