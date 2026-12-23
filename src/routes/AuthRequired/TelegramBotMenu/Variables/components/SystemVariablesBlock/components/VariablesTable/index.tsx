import React, { type ReactElement, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import telegramBotSystemVariables, {
  type TelegramBotSystemVariablesType,
} from 'constants/telegramBotSystemVariables';

import type { RouteID } from 'routes';

import Clipboard from 'components/ui/Clipboard';
import Table, { type TableProps } from 'components/ui/Table';

import TableRow from './components/TableRow';

import cn from 'utils/cn';

export interface VariablesTableProps extends Omit<
  TableProps,
  'size' | 'striped' | 'children'
> {
  type: TelegramBotSystemVariablesType;
}

export interface Variable {
  name: string;
  description: string;
}

type Variables = Record<TelegramBotSystemVariablesType, Variable[]>;

function VariablesTable({
  type,
  className,
  ...props
}: VariablesTableProps): ReactElement {
  const { i18n } = useTranslation<`${RouteID.TelegramBotMenuVariables}`, any>(
    'telegram-bot-menu-variables',
    { keyPrefix: 'systemVariablesBlock.table' },
  );

  const variables = useMemo<Variables>(
    () =>
      Object.keys(telegramBotSystemVariables).reduce<Variables>((acc, value) => {
        const type = value as TelegramBotSystemVariablesType;
        acc[type] = telegramBotSystemVariables[type].map(
          ({ name, getDescription }) => ({ name, description: getDescription() }),
        );
        return acc;
      }, {} as Variables),
    [i18n.language],
  );

  return (
    <div className={cn('rounded-sm', 'overflow-hidden', className)}>
      <Clipboard>
        <Table {...props} striped className='text-nowrap'>
          <Table.Body>
            {variables[type].map((variable) => (
              <TableRow key={variable.name} variable={variable} />
            ))}
          </Table.Body>
        </Table>
      </Clipboard>
    </div>
  );
}

export default VariablesTable;
