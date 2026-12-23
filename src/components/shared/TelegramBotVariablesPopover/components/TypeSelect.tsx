import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import Select, { type SelectProps } from 'components/ui/Select';

export enum Type {
  System = 'system',
  User = 'user',
  Temporary = 'temporary',
  Database = 'database',
  Other = 'other',
}

export interface TypeSelectProps extends Omit<SelectProps, 'size' | 'children'> {}

function TypeSelect(props: TypeSelectProps): ReactElement {
  const { t } = useTranslation('components', {
    keyPrefix: 'telegramBotVariablesPopover.typeSelect',
  });

  return (
    <Select {...props} size='sm'>
      {Object.values(Type).map((type) => (
        <option key={type} value={type}>
          {t(`values.${type}`)}
        </option>
      ))}
    </Select>
  );
}

export default TypeSelect;
