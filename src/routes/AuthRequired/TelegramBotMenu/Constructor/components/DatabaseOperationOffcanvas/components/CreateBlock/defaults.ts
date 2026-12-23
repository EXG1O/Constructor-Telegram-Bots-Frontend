import type { CreateBlockFormValues, CreateOperation } from './types';

export const DEFAULT_CREATE_OPERATION: CreateOperation = {
  data: JSON.stringify({ key: 'value' }, null, 2),
};
export const DEFAULT_CREATE_BLOCK_FORM_VALUES: CreateBlockFormValues = {
  create_operation: DEFAULT_CREATE_OPERATION,
};
