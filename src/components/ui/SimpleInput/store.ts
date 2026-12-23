import type { InputHTMLAttributes } from 'react';
import { createStore } from 'zustand';

import createZustandContext, { type BaseState } from 'utils/createZustandContext';

import { DEFAULT_SIZE } from './defaults';
import type { Size } from './types';

export interface StateData extends Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'autoFocus' | 'inputMode' | 'placeholder'
> {
  size: Size;
  invalid: boolean;
  value: string;

  onChange?: (value: string) => void;
}

export interface StateActions {
  setValue: (value: string) => void;
}

export type State = BaseState<StoreProps> & StateData & StateActions;

export interface StoreProps extends Partial<StateData> {}

function getData({
  size = DEFAULT_SIZE,
  invalid = false,
  value = '',
  ...rest
}: StoreProps): StateData {
  return { ...rest, size, invalid, value };
}

export const [SimpleInputStoreProvider, useSimpleInputStore] = createZustandContext(
  (props: StoreProps) =>
    createStore<State>((set, get) => ({
      ...getData(props),

      syncFromProps: ({ value: nextValue, ...props }) => {
        set(getData(props));

        if (nextValue !== undefined) {
          const { value, onChange } = get();

          if (nextValue !== value) {
            set({ value: nextValue });
            onChange?.(nextValue);
          }
        }
      },

      setValue: (value) => {
        set({ value });
        get().onChange?.(value);
      },
    })),
);
