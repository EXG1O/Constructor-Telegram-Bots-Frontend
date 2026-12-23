import { redirect } from 'react-router-dom';
import i18n from 'i18n';
import { queryClient } from 'tanstack-query';

import { RouteID } from 'routes';

import { createMessageToast } from 'components/ui/ToastContainer';

import reverse from 'utils/reverse';

import { extendedInstructionGetSectionListOptions } from './queries';

async function loader(): Promise<null> {
  try {
    await queryClient.query(
      extendedInstructionGetSectionListOptions({ lang: i18n.language }),
    );
  } catch {
    createMessageToast({
      message: i18n.t('messages.loader.error'),
      level: 'error',
    });
    throw redirect(reverse(RouteID.Home));
  }
  return null;
}

export default loader;
