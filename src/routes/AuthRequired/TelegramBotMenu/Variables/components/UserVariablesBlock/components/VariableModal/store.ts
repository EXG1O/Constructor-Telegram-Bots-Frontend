import { create } from 'zustand';

export interface StateParams {
  variableID: number | null;
  action: 'add' | 'edit';
  isShow: boolean;
}

export interface StateActions {
  showModal: (variableID?: number) => void;
  hideModal: () => void;
}

export type State = StateParams & StateActions;

export type InitialState = Omit<StateParams, 'onAdd' | 'onSave'>;

export const useVariableModalStore = create<State>((set) => ({
  variableID: null,
  action: 'add',
  isShow: false,

  showModal: (variableID) =>
    set({
      variableID: variableID ?? null,
      action: variableID ? 'edit' : 'add',
      isShow: true,
    }),
  hideModal: () => set({ isShow: false }),
}));
