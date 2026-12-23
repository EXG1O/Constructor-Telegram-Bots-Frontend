import React, { type HTMLAttributes, type ReactElement } from 'react';

import SearchInput from 'components/shared/SearchInput';
import Pagination from 'components/ui/Pagination';

import ModeTabs from './components/ModeTabs';

import useUsersQuery from '../../hooks/useUsersQuery';

import cn from 'utils/cn';

import { useUsersBlockStore } from '../../store';

export interface BlockToolbarProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {}

function BlockToolbar({ className, ...props }: BlockToolbarProps): ReactElement {
  const setOffset = useUsersBlockStore((state) => state.setOffset);
  const setSearch = useUsersBlockStore((state) => state.setSearch);

  const { data: pagination, isSuccess } = useUsersQuery({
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
