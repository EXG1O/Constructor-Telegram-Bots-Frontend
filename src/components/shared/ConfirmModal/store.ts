import { create } from 'zustand';

interface State {
  show: boolean;
  loading: boolean;
  title: string;
  text: string;
  onConfirm: (() => void) | null;
  onCancel: (() => void) | null;
}

interface Actions {
  setLoading: (loading: boolean) => void;

  showModal: (props: Omit<State, 'show' | 'loading'>) => void;
  hideModal: () => void;
}

const initialState: State = {
  show: false,
  loading: false,
  title: 'Unknown',
  text: 'Unknown',
  onConfirm: null,
  onCancel: null,
};

export const useConfirmModalStore = create<State & Actions>((set) => ({
  ...initialState,

  setLoading: (loading) => set({ loading }),

  showModal: (props) => set({ ...initialState, ...props, show: true }),
  hideModal: () => set({ show: false }),
}));
