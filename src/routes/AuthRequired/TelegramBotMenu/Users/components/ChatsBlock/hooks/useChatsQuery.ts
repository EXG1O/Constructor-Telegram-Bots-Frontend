import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from '@tanstack/react-query';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import type {
  TelegramBotsGetChatListError2,
  TelegramBotsGetChatListResponse,
} from 'api';
import type { telegramBotsGetChatListQueryKey } from 'api/client/@tanstack/react-query.gen';

import { CHAT_LIMIT } from '../options';
import { extendedTelegramBotsGetChatListOptions } from '../queries';
import { useChatsBlockStore } from '../store';
import convertModeToAPIParams from '../utils/convertModeToAPIParams';
import convertTypeToAPIParams from '../utils/convertTypeToAPIParams';

export type UseChatsQueryOptions<TData = TelegramBotsGetChatListResponse> = Omit<
  UseQueryOptions<
    TelegramBotsGetChatListResponse,
    TelegramBotsGetChatListError2,
    TData,
    ReturnType<typeof telegramBotsGetChatListQueryKey>
  >,
  'queryKey' | 'queryFn'
>;

function useChatsQuery<TData = TelegramBotsGetChatListResponse>(
  options?: UseChatsQueryOptions<TData>,
) {
  const botID = useRequireTelegramBotID();

  const offset = useChatsBlockStore((state) => state.offset);
  const search = useChatsBlockStore((state) => state.search);
  const mode = useChatsBlockStore((state) => state.mode);
  const type = useChatsBlockStore((state) => state.type);

  const { select: _select, ...baseOptions } = extendedTelegramBotsGetChatListOptions({
    path: { telegramBotId: botID },
    query: {
      limit: CHAT_LIMIT,
      offset,
      ...(search && { search }),
      ...convertModeToAPIParams(mode),
      ...convertTypeToAPIParams(type),
    },
  });

  return useQuery({ ...baseOptions, placeholderData: keepPreviousData, ...options });
}

export default useChatsQuery;
