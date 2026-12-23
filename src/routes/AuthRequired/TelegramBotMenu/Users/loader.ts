import { type LoaderFunctionArgs, redirect } from 'react-router-dom';
import i18n from 'i18n';

import { RouteID } from 'routes';

import { createMessageToast } from 'components/ui/ToastContainer';

import { prefetchChats } from './components/ChatsBlock/loader';
import { prefetchUsers } from './components/UsersBlock/loader';

import reverse from 'utils/reverse';

async function loader({ params }: LoaderFunctionArgs): Promise<null> {
  const botID: number = Number(params.telegramBotID);

  try {
    await Promise.all([prefetchChats({ botID }), prefetchUsers({ botID })]);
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
