import type { editor } from 'monaco-editor';

export type Size = 'sm' | 'md' | 'lg';

export interface Editor extends editor.IStandaloneCodeEditor {
  updateLayout: (shouldResetWidth?: boolean) => void;
}
