import { queryOptions } from '@tanstack/react-query';

import type { Options, TelegramBotsGetTelegramBotListData } from 'api';
import { telegramBotsGetTelegramBotListOptions } from 'api/client/@tanstack/react-query.gen';

export function extendedTelegramBotsGetTelegramBotListOptions(
  options?: Options<TelegramBotsGetTelegramBotListData>,
) {
  return queryOptions({
    ...telegramBotsGetTelegramBotListOptions(options),
    staleTime: 1000 * 60 * 15,
  });
}
