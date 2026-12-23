import { DEFAULT_DEFAULT_TYPE_ONLY } from './components/DefaultTypeOnlySection/defaults';
import { DEFAULT_TYPE } from './components/KeyboardTypeTabs/defaults';

import type { Keyboard, KeyboardBlockFormValues } from './types';

export const DEFAULT_KEYBOARD: Keyboard = {
  type: DEFAULT_TYPE,
  default_type_only: DEFAULT_DEFAULT_TYPE_ONLY,
  rows: [],
};
export const DEFAULT_KEYBOARD_BLOCK_FORM_VALUES: KeyboardBlockFormValues = {
  keyboard: DEFAULT_KEYBOARD,
};
