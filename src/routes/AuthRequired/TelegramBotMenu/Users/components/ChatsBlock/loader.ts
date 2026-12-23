import { queryClient } from 'tanstack-query';

import { CHAT_LIMIT } from './options';
import { extendedTelegramBotsGetChatListOptions } from './queries';
import { useChatsBlockStore } from './store';
import convertModeToAPIParams from './utils/convertModeToAPIParams';
import convertTypeToAPIParams from './utils/convertTypeToAPIParams';

export interface PrefetchChatsOptions {
  botID: number;
}

export async function prefetchChats({ botID }: PrefetchChatsOptions): Promise<void> {
  const { offset, search, mode, type } = useChatsBlockStore.getState();

  await queryClient.query(
    extendedTelegramBotsGetChatListOptions({
      path: { telegramBotId: botID },
      query: {
        limit: CHAT_LIMIT,
        offset,
        ...(search && { search }),
        ...convertModeToAPIParams(mode),
        ...convertTypeToAPIParams(type),
      },
    }),
  );
}
