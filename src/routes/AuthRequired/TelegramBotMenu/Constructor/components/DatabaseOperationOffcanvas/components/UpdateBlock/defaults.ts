import type { UpdateBlockFormValues, UpdateOperation } from './types';

export const DEFAULT_UPDATE_OPERATION: UpdateOperation = {
  overwrite: true,
  lookup_field_name: '',
  lookup_field_value: '',
  create_if_not_found: true,
  new_data: JSON.stringify({ key: 'value' }, null, 2),
};
export const DEFAULT_UPDATE_BLOCK_FORM_VALUES: UpdateBlockFormValues = {
  update_operation: DEFAULT_UPDATE_OPERATION,
};
