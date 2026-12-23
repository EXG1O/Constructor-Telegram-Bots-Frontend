import { useContext } from 'react';

import ModalContext from '../contexts/ModalContext';

function useModal() {
  const context = useContext(ModalContext);

  if (context === undefined) {
    throw new Error('useModal must be used with a ModalContext.');
  }

  return context;
}

export default useModal;
