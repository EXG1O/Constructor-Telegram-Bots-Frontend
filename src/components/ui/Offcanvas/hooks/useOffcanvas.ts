import { useContext } from 'react';

import OffcanvasContext from '../contexts/OffcanvasContext';

function useOffcanvas() {
  const context = useContext(OffcanvasContext);

  if (context === undefined) {
    throw new Error('useOffcanvas must be used with a OffcanvasContext.');
  }

  return context;
}

export default useOffcanvas;
