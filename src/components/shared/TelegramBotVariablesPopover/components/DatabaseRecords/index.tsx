import React, { type HTMLAttributes, type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import SearchInput from 'components/shared/SearchInput';
import List from 'components/ui/List';
import Pagination from 'components/ui/Pagination';

import RecordData from './components/RecordData';

import Loading from '../Loading';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import { telegramBotsGetDatabaseRecordListOptions } from 'api/client/@tanstack/react-query.gen';

import cn from 'utils/cn';

export interface DatabaseRecordsProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {}

function DatabaseRecords({ className, ...props }: DatabaseRecordsProps): ReactElement {
  const { t } = useTranslation('components', {
    keyPrefix: 'telegramBotVariablesPopover.databaseRecords',
  });

  const botID = useRequireTelegramBotID();

  const [offset, setOffset] = useState<number>(0);
  const [search, setSearch] = useState<string | null>(null);

  const {
    data: pagination,
    isSuccess,
    isPlaceholderData,
  } = useQuery({
    ...telegramBotsGetDatabaseRecordListOptions({
      path: { telegramBotId: botID },
      query: { limit: 3, offset, ...(search && { search }) },
    }),
    placeholderData: keepPreviousData,
  });

  function handleSearch(value: string): void {
    setSearch(value);
  }

  function handleCancel(): void {
    setSearch(null);
  }

  function handlePageChange(nextOffset: number): void {
    setOffset(nextOffset);
  }

  return (
    <div {...props} className={cn('flex', 'flex-col', 'w-full', 'gap-1', className)}>
      <SearchInput size='sm' onSearch={handleSearch} onCancel={handleCancel} />
      {isSuccess && !isPlaceholderData ? (
        <List size='sm' striped>
          <ul className='w-full overflow-hidden rounded-sm text-sm'>
            {pagination.count ? (
              pagination.results.map((record) => (
                <List.Item key={record.id}>
                  <RecordData appliedSearch={search} data={record.data} />
                </List.Item>
              ))
            ) : (
              <List.Item className='text-center'>{t('placeholders.empty')}</List.Item>
            )}
          </ul>
        </List>
      ) : (
        <Loading />
      )}
      {isSuccess && (
        <Pagination
          size='sm'
          itemCount={pagination.count}
          itemLimit={pagination.limit}
          itemOffset={pagination.offset}
          className='self-center'
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}

export default DatabaseRecords;
