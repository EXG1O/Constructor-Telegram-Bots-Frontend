import { useContext } from 'react';

import TableContext from '../contexts/TableContext';

function useTable() {
  const context = useContext(TableContext);

  if (context === undefined) {
    throw new Error('useTable must be used with a TableContext.');
  }

  return context;
}

export default useTable;
