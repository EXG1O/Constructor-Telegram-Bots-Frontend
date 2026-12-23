import React, { type HTMLAttributes, type ReactElement } from 'react';

import SearchInput from 'components/shared/SearchInput';
import Pagination from 'components/ui/Pagination';

import AddRecordButton from './components/AddRecordButton';

import useRecordsQuery from '../../hooks/useRecordsQuery';

import cn from 'utils/cn';

import { useRecordsStore } from '../../store';

export interface ToolbarProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {}

function Toolbar({ className, ...props }: ToolbarProps): ReactElement<ToolbarProps> {
  const setOffset = useRecordsStore((state) => state.setOffset);
  const setSearch = useRecordsStore((state) => state.setSearch);

  const { data: pagination, isSuccess } = useRecordsQuery({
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
    <div {...props} className={cn('flex', 'flex-wrap', 'w-full', 'gap-2', className)}>
      <AddRecordButton />
      <SearchInput
        size='sm'
        containerProps={{ className: 'flex-auto' }}
        onSearch={handleSearch}
        onCancel={handleCancel}
      />
      {isSuccess && pagination.count > pagination.limit && (
        <div className='inline-flex justify-center max-md:w-full'>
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

export default Toolbar;
