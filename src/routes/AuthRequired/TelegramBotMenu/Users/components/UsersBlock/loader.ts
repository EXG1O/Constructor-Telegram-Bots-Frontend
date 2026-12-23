import { queryClient } from 'tanstack-query';

import { USER_LIMIT } from './options';
import { extendedTelegramBotsGetUserListOptions } from './queries';
import { useUsersBlockStore } from './store';
import convertModeToAPIParams from './utils/convertModeToAPIParams';

export interface PrefetchUsersOptions {
  botID: number;
}

export async function prefetchUsers({ botID }: PrefetchUsersOptions): Promise<void> {
  const { offset, search, mode } = useUsersBlockStore.getState();

  await queryClient.query(
    extendedTelegramBotsGetUserListOptions({
      path: { telegramBotId: botID },
      query: {
        limit: USER_LIMIT,
        offset,
        ...(search && { search }),
        ...convertModeToAPIParams(mode),
      },
    }),
  );
}
