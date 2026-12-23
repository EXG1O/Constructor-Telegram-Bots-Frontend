import React, { type HTMLAttributes, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import List from 'components/ui/List';
import Spinner from 'components/ui/Spinner';

import RecordItem from './RecordItem';

import useRecordsQuery from '../hooks/useRecordsQuery';

import cn from 'utils/cn';

import { useRecordsStore } from '../store';

export interface RecordListProps extends Omit<
  HTMLAttributes<HTMLUListElement>,
  'children'
> {}

function RecordList({ className, ...props }: RecordListProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuDatabase}`, any>(
    'telegram-bot-menu-database',
    { keyPrefix: 'list' },
  );

  const search = useRecordsStore((state) => state.search);

  const {
    data: records,
    isSuccess,
    isPlaceholderData,
  } = useRecordsQuery({
    select: (data) => data.results,
  });

  return (
    <List striped>
      <ol
        {...props}
        className={cn('w-full', 'rounded-sm', 'overflow-hidden', className)}
      >
        {isSuccess && !isPlaceholderData ? (
          records.length ? (
            records.map((record) => <RecordItem key={record.id} record={record} />)
          ) : (
            <List.Item className='text-center'>
              {search
                ? t('placeholders.empty', { context: 'search' })
                : t('placeholders.empty')}
            </List.Item>
          )
        ) : (
          <List.Item className='flex justify-center'>
            <Spinner size='sm' />
          </List.Item>
        )}
      </ol>
    </List>
  );
}

export default RecordList;
