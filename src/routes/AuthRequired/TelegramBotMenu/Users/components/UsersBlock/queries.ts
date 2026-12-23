import { queryOptions } from '@tanstack/react-query';

import type { Options, TelegramBotsGetUserListData } from 'api';
import { telegramBotsGetUserListOptions } from 'api/client/@tanstack/react-query.gen';

export function extendedTelegramBotsGetUserListOptions(
  options: Options<TelegramBotsGetUserListData>,
) {
  return queryOptions({
    ...telegramBotsGetUserListOptions(options),
    staleTime: 1000 * 60 * 5,
  });
}
