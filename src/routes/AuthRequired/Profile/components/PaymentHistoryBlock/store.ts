import { create } from 'zustand';

export interface StateParams {
  offset: number;
}

export interface StateActions {
  setOffset: (offset: number) => void;
}

export type State = StateParams & StateActions;

export const usePaymentHistoryBlockStore = create<State>((set) => ({
  offset: 0,
  setOffset: (offset) => set({ offset }),
}));
