import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from '@tanstack/react-query';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import type {
  TelegramBotsGetUserListError2,
  TelegramBotsGetUserListResponse,
} from 'api';
import type { telegramBotsGetUserListQueryKey } from 'api/client/@tanstack/react-query.gen';

import { USER_LIMIT } from '../options';
import { extendedTelegramBotsGetUserListOptions } from '../queries';
import { useUsersBlockStore } from '../store';
import convertModeToAPIParams from '../utils/convertModeToAPIParams';

export type UseUsersQueryOptions<TData = TelegramBotsGetUserListResponse> = Omit<
  UseQueryOptions<
    TelegramBotsGetUserListResponse,
    TelegramBotsGetUserListError2,
    TData,
    ReturnType<typeof telegramBotsGetUserListQueryKey>
  >,
  'queryKey' | 'queryFn'
>;

function useUsersQuery<TData = TelegramBotsGetUserListResponse>(
  options?: UseUsersQueryOptions<TData>,
) {
  const botID = useRequireTelegramBotID();

  const offset = useUsersBlockStore((state) => state.offset);
  const search = useUsersBlockStore((state) => state.search);
  const mode = useUsersBlockStore((state) => state.mode);

  const { select: _select, ...baseOptions } = extendedTelegramBotsGetUserListOptions({
    path: { telegramBotId: botID },
    query: {
      limit: USER_LIMIT,
      offset,
      ...(search && { search }),
      ...convertModeToAPIParams(mode),
    },
  });

  return useQuery({ ...baseOptions, placeholderData: keepPreviousData, ...options });
}

export default useUsersQuery;
