import { redirect } from 'react-router-dom';
import { queryClient } from 'tanstack-query';
import { extendedUsersGetUserOptions } from 'tanstack-query/queries';

import { RouteID } from 'routes';

import reverse from 'utils/reverse';

async function loader(): Promise<null> {
  try {
    await queryClient.query(extendedUsersGetUserOptions());
  } catch {
    throw redirect(reverse(RouteID.Home));
  }
  return null;
}

export default loader;
