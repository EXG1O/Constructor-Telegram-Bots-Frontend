import React, { lazy, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, type UseQueryOptions } from '@tanstack/react-query';

import type { RouteID } from 'routes';

import Modal, { type ModalProps } from 'components/ui/Modal';
import Spinner from 'components/ui/Spinner';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import { telegramBotsGetUserTimelineStatsOptions } from 'api/client/@tanstack/react-query.gen';

const ChartBlock = lazy(() => import('./components/ChartBlock'));

export interface StatsModalProps extends Omit<ModalProps, 'children'> {}

const DEFAULT_QUERY_OPTIONS: Partial<UseQueryOptions<any, any, any, any>> = {
  staleTime: 1000 * 60 * 15,
  notifyOnChangeProps: ['data', 'isLoading'],
};

function StatsModal({ show: isShow, ...props }: StatsModalProps): ReactElement {
  const { t } = useTranslation<`${RouteID.Root}`, any>('root', {
    keyPrefix: 'header.telegramBotDropdown.statsModal',
  });

  const botID = useRequireTelegramBotID();

  const baseQueryOptions: Partial<UseQueryOptions<any, any, any, any>> = {
    ...DEFAULT_QUERY_OPTIONS,
    enabled: isShow,
  };
  const newUsersStatsQuery = useQuery({
    ...baseQueryOptions,
    ...telegramBotsGetUserTimelineStatsOptions({
      path: { telegramBotId: botID },
      query: { field: 'activated_date', days: 90 },
    }),
  });
  const usersLastActivityStatsQuery = useQuery({
    ...baseQueryOptions,
    ...telegramBotsGetUserTimelineStatsOptions({
      path: { telegramBotId: botID },
      query: { field: 'last_activity_date', days: 90 },
    }),
  });

  return (
    <Modal {...props} show={isShow}>
      <Modal.Content>
        <Modal.Header closeButton>
          <Modal.Title>{t('title')}</Modal.Title>
        </Modal.Header>
        <Modal.Body className='flex flex-col gap-3'>
          <Suspense fallback={<Spinner className='self-center' />}>
            <ChartBlock
              title={t('newUsersChart.title')}
              data={newUsersStatsQuery.data}
              loading={newUsersStatsQuery.isLoading}
            />
            <ChartBlock
              title={t('usersLastActivityChart.title')}
              data={usersLastActivityStatsQuery.data}
              loading={usersLastActivityStatsQuery.isLoading}
            />
          </Suspense>
        </Modal.Body>
      </Modal.Content>
    </Modal>
  );
}

export default StatsModal;
