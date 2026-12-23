import { useContext } from 'react';

import TabsContext from '../contexts/TabsContext';

function useTabs() {
  const context = useContext(TabsContext);

  if (context === undefined) {
    throw new Error('useTabs must be used with a TabsContext.');
  }

  return context;
}

export default useTabs;
