import { type LoaderFunctionArgs, redirect } from 'react-router-dom';
import Language from 'enums/language';
import { queryClient } from 'tanstack-query';
import { extendedUsersGetUserOptions } from 'tanstack-query/queries';

import { RouteID } from 'routes';

import reverse from 'utils/reverse';

async function loader({ params: { lang } }: LoaderFunctionArgs): Promise<null> {
  if (lang && !Object.values(Language).includes(lang as any)) {
    throw redirect(reverse(RouteID.Home));
  }

  await queryClient.query(extendedUsersGetUserOptions()).catch(() => {});
  return null;
}

export default loader;
