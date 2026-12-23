import { DEFAULT_NEXT_PART_OPERATOR } from '../NextPartOperatorSelect/defaults';
import { DEFAULT_OPERATOR } from '../OperatorSelect/defaults';

import type { Part } from './types';

export const DEFAULT_PART: Part = {
  type: '+',
  first_value: '',
  operator: DEFAULT_OPERATOR,
  second_value: '',
  next_part_operator: DEFAULT_NEXT_PART_OPERATOR,
};
