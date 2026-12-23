import { Method } from './enums';
import type { MethodBlockFormValues } from './types';

export const DEFAULT_METHOD: Method = Method.Get;
export const DEFAULT_METHOD_BLOCK_FORM_VALUES: MethodBlockFormValues = {
  method: DEFAULT_METHOD,
};
