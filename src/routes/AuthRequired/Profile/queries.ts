import { queryOptions } from '@tanstack/react-query';

import type { Options, UsersGetTokenListData } from 'api';
import { usersGetTokenListOptions } from 'api/client/@tanstack/react-query.gen';

export function extendedUsersGetTokenListOptions(
  options?: Options<UsersGetTokenListData>,
) {
  return queryOptions({
    ...usersGetTokenListOptions(options),
    staleTime: 1000 * 60 * 5,
  });
}
