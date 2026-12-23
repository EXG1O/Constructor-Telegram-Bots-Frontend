import { queryOptions } from '@tanstack/react-query';

import type { Options, TelegramBotsGetTelegramBotData, UsersGetUserData } from 'api';
import {
  telegramBotsGetTelegramBotOptions,
  usersGetUserOptions,
} from 'api/client/@tanstack/react-query.gen';

export function extendedTelegramBotsGetTelegramBotOptions(
  options: Options<TelegramBotsGetTelegramBotData>,
) {
  return queryOptions({
    ...telegramBotsGetTelegramBotOptions(options),
    staleTime: 1000 * 60 * 5,
  });
}

export function extendedUsersGetUserOptions(options?: Options<UsersGetUserData>) {
  return queryOptions({ ...usersGetUserOptions(options), staleTime: 1000 * 60 * 5 });
}
