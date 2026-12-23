import { queryClient } from 'tanstack-query';

import { VARIABLE_LIMIT } from './options';
import { extendedTelegramBotsGetVariableListOptions } from './queries';
import { useUserVariablesStore } from './store';

export interface PrefetchUserVariablesOptions {
  botID: number;
}

export async function prefetchUserVariables({
  botID,
}: PrefetchUserVariablesOptions): Promise<void> {
  const { offset, search } = useUserVariablesStore.getState();

  await queryClient.query(
    extendedTelegramBotsGetVariableListOptions({
      path: { telegramBotId: botID },
      query: { limit: VARIABLE_LIMIT, offset, ...(search && { search }) },
    }),
  );
}
