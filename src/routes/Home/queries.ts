import { queryOptions } from '@tanstack/react-query';

import type { Options, TelegramBotsGetStatsData, UsersGetStatsData } from 'api';
import {
  telegramBotsGetStatsOptions,
  usersGetStatsOptions,
} from 'api/client/@tanstack/react-query.gen';

export function extendedUsersGetStatsOptions(options?: Options<UsersGetStatsData>) {
  return queryOptions({ ...usersGetStatsOptions(options), staleTime: 1000 * 60 * 60 });
}

export function extendedTelegramBotsGetStatsOptions(
  options?: Options<TelegramBotsGetStatsData>,
) {
  return queryOptions({
    ...telegramBotsGetStatsOptions(options),
    staleTime: 1000 * 60 * 60,
  });
}
