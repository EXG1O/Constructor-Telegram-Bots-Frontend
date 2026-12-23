import { queryClient } from 'tanstack-query';

import { TokenType } from 'api';

import { extendedUsersGetTokenListOptions } from '../../queries';

export async function prefetchRefreshTokens(): Promise<void> {
  await queryClient.query(
    extendedUsersGetTokenListOptions({ query: { type: TokenType.Refresh } }),
  );
}
