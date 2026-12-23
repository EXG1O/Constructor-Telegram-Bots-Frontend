import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from '@tanstack/react-query';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import type {
  TelegramBotsGetDatabaseRecordListError,
  TelegramBotsGetDatabaseRecordListResponse,
} from 'api';
import type { telegramBotsGetDatabaseRecordListQueryKey } from 'api/client/@tanstack/react-query.gen';

import { RECORD_LIMIT } from '../options';
import { extendedTelegramBotsGetDatabaseRecordListOptions } from '../queries';
import { useRecordsStore } from '../store';

export type UseRecordsQueryOptions<TData = TelegramBotsGetDatabaseRecordListResponse> =
  Omit<
    UseQueryOptions<
      TelegramBotsGetDatabaseRecordListResponse,
      TelegramBotsGetDatabaseRecordListError,
      TData,
      ReturnType<typeof telegramBotsGetDatabaseRecordListQueryKey>
    >,
    'queryKey' | 'queryFn'
  >;

function useRecordsQuery<TData = TelegramBotsGetDatabaseRecordListResponse>(
  options?: UseRecordsQueryOptions<TData>,
) {
  const botID = useRequireTelegramBotID();

  const offset = useRecordsStore((state) => state.offset);
  const search = useRecordsStore((state) => state.search);

  const { select: _select, ...baseOptions } =
    extendedTelegramBotsGetDatabaseRecordListOptions({
      path: { telegramBotId: botID },
      query: { limit: RECORD_LIMIT, offset, ...(search && { search }) },
    });

  return useQuery({ ...baseOptions, placeholderData: keepPreviousData, ...options });
}

export default useRecordsQuery;
