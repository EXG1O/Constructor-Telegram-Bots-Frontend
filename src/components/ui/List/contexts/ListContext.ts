import { createContext } from 'react';

import type { Size } from '../types';

export interface ListContextProps {
  size: Size;
  striped: boolean;
}

const ListContext = createContext<ListContextProps | undefined>(undefined);

export default ListContext;
