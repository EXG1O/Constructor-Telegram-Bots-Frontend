import { useContext } from 'react';

import ClipboardContext from '../contexts/ClipboardContext';

function useClipboard() {
  const context = useContext(ClipboardContext);

  if (context === undefined) {
    throw new Error('useClipboard must be used with a Clipboard.');
  }

  return context;
}

export default useClipboard;
