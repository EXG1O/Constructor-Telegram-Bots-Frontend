import { queryOptions } from '@tanstack/react-query';

import type { Options, TelegramBotsGetDatabaseRecordListData } from 'api';
import { telegramBotsGetDatabaseRecordListOptions } from 'api/client/@tanstack/react-query.gen';

export function extendedTelegramBotsGetDatabaseRecordListOptions(
  options: Options<TelegramBotsGetDatabaseRecordListData>,
) {
  return queryOptions({
    ...telegramBotsGetDatabaseRecordListOptions(options),
    staleTime: 1000 * 60 * 5,
  });
}
