import { type LoaderFunctionArgs, redirect } from 'react-router-dom';
import i18n from 'i18n';
import { queryClient } from 'tanstack-query';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import { RouteID } from 'routes';

import { createMessageToast } from 'components/ui/ToastContainer';

import reverse from 'utils/reverse';

async function loader({ params }: LoaderFunctionArgs): Promise<null> {
  try {
    await queryClient.query(
      extendedTelegramBotsGetTelegramBotOptions({
        path: { id: Number(params.telegramBotID) },
      }),
    );
  } catch {
    createMessageToast({
      message: i18n.t('messages.loader.error'),
      level: 'error',
    });
    throw redirect(reverse(RouteID.TelegramBots));
  }
  return null;
}

export default loader;
