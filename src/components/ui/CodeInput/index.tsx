import React, { type ReactElement, type ReactNode } from 'react';

import CodeInputContainer from './components/CodeInputContainer';
import CodeInputEditor from './components/CodeInputEditor';
import CodeInputToolbar from './components/CodeInputToolbar';

import { CodeInputStoreProvider, type StoreProps } from './store';

export interface CodeInputProps extends StoreProps {
  children?: ReactNode;
}

function CodeInput({ children, ...storeProps }: CodeInputProps): ReactElement {
  return (
    <CodeInputStoreProvider storeProps={storeProps}>
      {children || (
        <CodeInputContainer>
          <CodeInputEditor />
        </CodeInputContainer>
      )}
    </CodeInputStoreProvider>
  );
}

export default Object.assign(CodeInput, {
  Container: CodeInputContainer,
  Toolbar: CodeInputToolbar,
  Editor: CodeInputEditor,
});
