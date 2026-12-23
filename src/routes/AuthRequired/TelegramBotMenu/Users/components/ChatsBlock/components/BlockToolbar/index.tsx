import React, { type HTMLAttributes, type ReactElement } from 'react';

import SearchInput from 'components/shared/SearchInput';
import Pagination from 'components/ui/Pagination';

import ModeTabs from './components/ModeTabs';
import TypeTabs from './components/TypeTabs';

import useChatsQuery from '../../hooks/useChatsQuery';

import cn from 'utils/cn';

import { useChatsBlockStore } from '../../store';

export interface BlockToolbarProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {}

function BlockToolbar({ className, ...props }: BlockToolbarProps): ReactElement {
  const setOffset = useChatsBlockStore((state) => state.setOffset);
  const setSearch = useChatsBlockStore((state) => state.setSearch);

  const { data: pagination, isSuccess } = useChatsQuery({
    select: ({ count, limit, offset }) => ({ count, limit, offset }),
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
    <div {...props} className={cn('flex', 'w-full', 'flex-wrap', 'gap-2', className)}>
      <ModeTabs />
      <TypeTabs />
      <SearchInput
        size='sm'
        containerProps={{ className: 'flex-auto' }}
        onSearch={handleSearch}
        onCancel={handleCancel}
      />
      {isSuccess && pagination.count > pagination.limit && (
        <div className='inline-flex justify-center max-sm:w-full'>
          <Pagination
            size='sm'
            itemCount={pagination.count}
            itemLimit={pagination.limit}
            itemOffset={pagination.offset}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}

export default BlockToolbar;
