import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from '@tanstack/react-query';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import type {
  TelegramBotsGetVariableListError,
  TelegramBotsGetVariableListResponse,
} from 'api';
import type { telegramBotsGetVariableListQueryKey } from 'api/client/@tanstack/react-query.gen';

import { VARIABLE_LIMIT } from '../options';
import { extendedTelegramBotsGetVariableListOptions } from '../queries';
import { useUserVariablesStore } from '../store';

export type UseVariablesQueryOptions<TData = TelegramBotsGetVariableListResponse> =
  Omit<
    UseQueryOptions<
      TelegramBotsGetVariableListResponse,
      TelegramBotsGetVariableListError,
      TData,
      ReturnType<typeof telegramBotsGetVariableListQueryKey>
    >,
    'queryKey' | 'queryFn'
  >;

function useVariablesQuery<TData = TelegramBotsGetVariableListResponse>(
  options?: UseVariablesQueryOptions<TData>,
) {
  const botID = useRequireTelegramBotID();

  const offset = useUserVariablesStore((state) => state.offset);
  const search = useUserVariablesStore((state) => state.search);

  const { select: _select, ...baseOptions } =
    extendedTelegramBotsGetVariableListOptions({
      path: { telegramBotId: botID },
      query: { limit: VARIABLE_LIMIT, offset, ...(search && { search }) },
    });

  return useQuery({ ...baseOptions, placeholderData: keepPreviousData, ...options });
}

export default useVariablesQuery;
