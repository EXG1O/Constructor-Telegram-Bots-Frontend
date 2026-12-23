import { create } from 'zustand';

import { Mode } from './components/BlockToolbar/components/ModeTabs';
import { Type } from './components/BlockToolbar/components/TypeTabs';

export interface StateParams {
  offset: number;
  search: string | null;
  mode: Mode;
  type: Type;
}

export interface StateActions {
  setOffset: (offset: number) => void;
  setSearch: (search: string | null) => void;
  setMode: (mode: Mode) => void;
  setType: (type: Type) => void;
}

export type State = StateParams & StateActions;

export const useChatsBlockStore = create<State>((set) => ({
  offset: 0,
  search: null,
  mode: Mode.All,
  type: Type.All,

  setOffset: (offset) => set({ offset }),
  setSearch: (search) => set({ search }),
  setMode: (mode) => set({ mode }),
  setType: (type) => set({ type }),
}));
