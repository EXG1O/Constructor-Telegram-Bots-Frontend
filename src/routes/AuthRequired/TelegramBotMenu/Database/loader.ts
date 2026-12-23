import { type LoaderFunctionArgs, redirect } from 'react-router-dom';
import i18n from 'i18n';
import { queryClient } from 'tanstack-query';

import { RouteID } from 'routes';

import { createMessageToast } from 'components/ui/ToastContainer';

import reverse from 'utils/reverse';

import { RECORD_LIMIT } from './options';
import { extendedTelegramBotsGetDatabaseRecordListOptions } from './queries';
import { useRecordsStore } from './store';

async function loader({ params }: LoaderFunctionArgs): Promise<null> {
  const botID: number = Number(params.telegramBotID);

  const { offset, search } = useRecordsStore.getState();

  try {
    await queryClient.query(
      extendedTelegramBotsGetDatabaseRecordListOptions({
        path: { telegramBotId: botID },
        query: { limit: RECORD_LIMIT, offset, ...(search && { search }) },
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
