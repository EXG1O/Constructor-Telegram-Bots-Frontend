import { queryOptions } from '@tanstack/react-query';

import type { Options, TelegramBotsGetChatListData } from 'api';
import { telegramBotsGetChatListOptions } from 'api/client/@tanstack/react-query.gen';

export function extendedTelegramBotsGetChatListOptions(
  options: Options<TelegramBotsGetChatListData>,
) {
  return queryOptions({
    ...telegramBotsGetChatListOptions(options),
    staleTime: 1000 * 60 * 5,
  });
}
