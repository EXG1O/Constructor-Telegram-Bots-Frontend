import React, { type ReactElement, type ReactNode } from 'react';

import SimpleInputContainer from './components/SimpleInputContainer';
import SimpleInputEditor from './components/SimpleInputEditor';
import SimpleInputToolbar from './components/SimpleInputToolbar';

import { SimpleInputStoreProvider, type StoreProps } from './store';

export interface SimpleInputProps extends StoreProps {
  children?: ReactNode;
}

function SimpleInput({ children, ...storeProps }: SimpleInputProps): ReactElement {
  return (
    <SimpleInputStoreProvider storeProps={storeProps}>
      {children || (
        <SimpleInputContainer>
          <SimpleInputEditor />
        </SimpleInputContainer>
      )}
    </SimpleInputStoreProvider>
  );
}

export default Object.assign(SimpleInput, {
  Container: SimpleInputContainer,
  Toolbar: SimpleInputToolbar,
  Editor: SimpleInputEditor,
});
