import { useContext } from 'react';

import ListContext from '../contexts/ListContext';

function useList() {
  const context = useContext(ListContext);

  if (context === undefined) {
    throw new Error('useList must be used with a ListContext.');
  }

  return context;
}

export default useList;
