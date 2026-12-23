import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import PlusButton from 'components/shared/PlusButton';
import SearchInput from 'components/shared/SearchInput';
import Pagination from 'components/ui/Pagination';

import { useVariableModalStore } from './VariableModal/store';

import useVariablesQuery from '../hooks/useVariablesQuery';

import { useUserVariablesStore } from '../store';

function Toolbar(): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuVariables}`, any>(
    'telegram-bot-menu-variables',
    { keyPrefix: 'userVariablesBlock.toolbar' },
  );

  const showVariableModal = useVariableModalStore((state) => state.showModal);

  const setOffset = useUserVariablesStore((state) => state.setOffset);
  const setSearch = useUserVariablesStore((state) => state.setSearch);

  const { data: pagination, isSuccess } = useVariablesQuery({
    select: ({ count, limit, offset }) => ({ count, limit, offset }),
  });

  function handleAddClick(): void {
    showVariableModal();
  }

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
    <div className='flex w-full flex-wrap gap-2'>
      <PlusButton
        size='sm'
        variant='dark'
        className='max-md:w-full'
        onClick={handleAddClick}
      >
        {t('addVariableButton')}
      </PlusButton>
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
