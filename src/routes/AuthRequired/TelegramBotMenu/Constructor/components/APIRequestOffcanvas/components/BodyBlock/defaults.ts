import type { Body, BodyBlockFormValues } from './types';

export const DEFAULT_BODY: Body = JSON.stringify({ key: 'value' }, null, 2);
export const DEFAULT_BODY_BLOCK_FORM_VALUES: BodyBlockFormValues = {
  body: DEFAULT_BODY,
};
