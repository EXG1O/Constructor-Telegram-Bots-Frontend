import { createContext } from 'react';

import type { Size } from '../types';

export interface TabsContextProps {
  size: Size;
  value: string;
  onChange?: (value: string) => void;
}

const TabsContext = createContext<TabsContextProps | undefined>(undefined);

export default TabsContext;
