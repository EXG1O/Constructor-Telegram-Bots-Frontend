import { create } from 'zustand';

import { Mode } from './components/BlockToolbar/components/ModeTabs';

export interface StateParams {
  offset: number;
  search: string | null;
  mode: Mode;
}

export interface StateActions {
  setOffset: (offset: number) => void;
  setSearch: (search: string | null) => void;
  setMode: (mode: Mode) => void;
}

export type State = StateParams & StateActions;

export const useUsersBlockStore = create<State>((set) => ({
  offset: 0,
  search: null,
  mode: Mode.All,

  setOffset: (offset) => set({ offset }),
  setSearch: (search) => set({ search }),
  setMode: (mode) => set({ mode }),
}));
