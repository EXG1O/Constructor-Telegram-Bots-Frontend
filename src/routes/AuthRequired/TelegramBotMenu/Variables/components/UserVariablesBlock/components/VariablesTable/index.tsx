import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import Clipboard from 'components/ui/Clipboard';
import Spinner from 'components/ui/Spinner';
import Table, { type TableProps } from 'components/ui/Table';

import TableRow from './components/TableRow';

import useVariablesQuery from '../../hooks/useVariablesQuery';

import cn from 'utils/cn';

import { useUserVariablesStore } from '../../store';

export interface VariablesTableProps extends Omit<
  TableProps,
  'size' | 'striped' | 'children'
> {}

function VariablesTable({ className, ...props }: VariablesTableProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuVariables}`, any>(
    'telegram-bot-menu-variables',
    { keyPrefix: 'userVariablesBlock.table' },
  );

  const search = useUserVariablesStore((state) => state.search);

  const {
    data: variables,
    isSuccess,
    isPlaceholderData,
  } = useVariablesQuery({
    select: (data) => data.results,
  });

  return (
    <div className='overflow-hidden rounded-sm'>
      <Clipboard>
        <Table {...props} striped className={cn('align-middle', className)}>
          <Table.Body>
            {isSuccess && !isPlaceholderData ? (
              variables.length ? (
                variables.map((variable) => (
                  <TableRow key={variable.id} variable={variable} />
                ))
              ) : (
                <Table.Row>
                  <Table.Cell className='text-center'>
                    {search
                      ? t('placeholders.empty', { context: 'search' })
                      : t('placeholders.empty')}
                  </Table.Cell>
                </Table.Row>
              )
            ) : (
              <Table.Row>
                <Table.Cell>
                  <div className='flex w-full justify-center'>
                    <Spinner size='sm' />
                  </div>
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>
      </Clipboard>
    </div>
  );
}

export default VariablesTable;
