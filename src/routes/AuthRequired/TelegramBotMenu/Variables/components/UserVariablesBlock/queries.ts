import { queryOptions } from '@tanstack/react-query';

import type { Options, TelegramBotsGetVariableListData } from 'api';
import { telegramBotsGetVariableListOptions } from 'api/client/@tanstack/react-query.gen';

export function extendedTelegramBotsGetVariableListOptions(
  options: Options<TelegramBotsGetVariableListData>,
) {
  return queryOptions({
    ...telegramBotsGetVariableListOptions(options),
    staleTime: 1000 * 60 * 5,
  });
}
