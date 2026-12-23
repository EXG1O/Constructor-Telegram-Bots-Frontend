import Quill from 'quill';
import { createStore } from 'zustand';

import createZustandContext, { type BaseState } from 'utils/createZustandContext';

import { DEFAULT_FORMATS, DEFAULT_SIZE } from './defaults';
import type { Size } from './types';

export interface StateData {
  toolbarElement: HTMLDivElement | null;
  editorElement: HTMLDivElement | null;

  height?: string;
  size: Size;
  invalid: boolean;

  quill: Quill | null;
  readOnly?: boolean;
  formats?: string[] | null;
  value?: string;
  placeholder?: string;
  onMount?: (quill: Quill) => void;
  onChange?: (value: string) => void;
}

export interface StateActions {
  setToolbarElement: (toolbarElement: HTMLDivElement | null) => void;
  setEditorElement: (editorElement: HTMLDivElement | null) => void;

  initQuill: () => void;
  setReadOnly: (readOnly: boolean) => void;
  setValue: (value: string) => void;
  setPlaceholder: (placeholder: string) => void;
}

export type State = BaseState<StoreProps> & StateData & StateActions;

export interface StoreProps extends Partial<
  Omit<StateData, 'toolbarElement' | 'editorElement' | 'quill'>
> {}

function getData({
  size = DEFAULT_SIZE,
  invalid = false,
  formats = [...DEFAULT_FORMATS],
  ...rest
}: StoreProps): Omit<StateData, 'toolbarElement' | 'editorElement' | 'quill'> {
  return { ...rest, size, invalid, formats };
}

export const [RichInputStoreProvider, useRichInputStore] = createZustandContext(
  (props: StoreProps) =>
    createStore<State>((set, get) => ({
      ...getData(props),

      toolbarElement: null,
      editorElement: null,
      quill: null,

      syncFromProps: ({ readOnly, value, placeholder, ...props }) => {
        set(getData(props));

        const { quill, setReadOnly, setValue, setPlaceholder } = get();

        if (readOnly !== undefined) {
          setReadOnly(readOnly);
        }
        if (value !== undefined && value !== quill?.getSemanticHTML()) {
          setValue(value);
        }
        if (placeholder !== undefined) {
          setPlaceholder(placeholder);
        }
      },

      setToolbarElement: (toolbarElement) => set({ toolbarElement }),
      setEditorElement: (editorElement) => set({ editorElement }),

      initQuill: () => {
        const {
          toolbarElement,
          editorElement,
          readOnly,
          formats,
          value,
          placeholder,
          onMount,
          setValue,
        } = get();
        if (!toolbarElement || !editorElement) return;

        const quill = new Quill(editorElement, {
          modules: {
            toolbar: {
              container: toolbarElement,
              handlers: {
                link: () => {},
              },
            },
          },
          readOnly,
          formats,
          placeholder,
        });
        quill.on(Quill.events.TEXT_CHANGE, () => {
          const { value, onChange } = get();

          const nextValue: string = quill.getSemanticHTML();
          if (nextValue === value) return;

          set({ value: nextValue });
          onChange?.(nextValue);
        });
        set({ quill });

        if (value) {
          setValue(value);
        }

        onMount?.(quill);
      },
      setReadOnly: (isReadOnly) => {
        set({ readOnly: isReadOnly });

        const { quill } = get();
        quill?.[isReadOnly ? 'disable' : 'enable']();
      },
      setValue: (value) => {
        set({ value });

        const { quill } = get();
        if (!quill) return;

        const selectionRange = quill.getSelection();

        quill.setContents(quill.clipboard.convert({ html: value }));
        quill.setSelection(selectionRange);
      },
      setPlaceholder: (placeholder) => {
        set({ placeholder });

        const { quill } = get();
        quill?.root.setAttribute('data-placeholder', placeholder);
      },
    })),
);
