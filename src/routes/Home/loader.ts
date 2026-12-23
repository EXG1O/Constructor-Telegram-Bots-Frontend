import { queryClient } from 'tanstack-query';

import {
  extendedTelegramBotsGetStatsOptions,
  extendedUsersGetStatsOptions,
} from './queries';

async function loader(): Promise<null> {
  await Promise.all([
    queryClient.query(extendedUsersGetStatsOptions()),
    queryClient.query(extendedTelegramBotsGetStatsOptions()),
  ]);
  return null;
}

export default loader;
