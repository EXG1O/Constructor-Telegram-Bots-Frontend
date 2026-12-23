import React, { type HTMLAttributes, type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import List from 'components/ui/List';
import Pagination from 'components/ui/Pagination';

import Loading from './Loading';
import SelectButton from './SelectButton';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import { telegramBotsGetTemporaryVariableListOptions } from 'api/client/@tanstack/react-query.gen';

import cn from 'utils/cn';

export interface TemporaryVariablesProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {}

function TemporaryVariables({
  className,
  ...props
}: TemporaryVariablesProps): ReactElement {
  const { t } = useTranslation('components', {
    keyPrefix: 'telegramBotVariablesPopover.temporaryVariables',
  });

  const botID = useRequireTelegramBotID();

  const [offset, setOffset] = useState<number>(0);

  const {
    data: pagination,
    isSuccess,
    isPlaceholderData,
  } = useQuery({
    ...telegramBotsGetTemporaryVariableListOptions({
      path: { telegramBotId: botID },
      query: { limit: 9, offset },
    }),
    staleTime: 1000 * 60 * 5,
    placeholderData: keepPreviousData,
  });

  function handlePageChange(nextOffset: number): void {
    setOffset(nextOffset);
  }

  return (
    <div {...props} className={cn('flex', 'flex-col', 'w-full', 'gap-1', className)}>
      {isSuccess && !isPlaceholderData ? (
        <List size='sm' striped>
          <ul className='w-full overflow-hidden rounded-sm text-sm'>
            {pagination.count ? (
              pagination.results.map((variable) => (
                <List.Item key={variable.id} className='flex gap-1'>
                  <span className='flex-auto overflow-x-auto scrollbar-thin'>
                    {variable.name}
                  </span>
                  <SelectButton variable={['TEMPORARY', variable.name].join('.')} />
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

export default TemporaryVariables;
