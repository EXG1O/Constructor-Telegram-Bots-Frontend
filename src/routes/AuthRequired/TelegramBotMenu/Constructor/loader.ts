import { type LoaderFunctionArgs, redirect } from 'react-router-dom';
import i18n from 'i18n';
import { queryClient } from 'tanstack-query';

import { RouteID } from 'routes';

import { createMessageToast } from 'components/ui/ToastContainer';

import type { Options } from 'api';

import reverse from 'utils/reverse';

import {
  extendedTelegramBotsGetDiagramActionListOptions,
  extendedTelegramBotsGetDiagramApiRequestListOptions,
  extendedTelegramBotsGetDiagramBackgroundTaskListOptions,
  extendedTelegramBotsGetDiagramConditionListOptions,
  extendedTelegramBotsGetDiagramDatabaseOperationListOptions,
  extendedTelegramBotsGetDiagramInvoiceListOptions,
  extendedTelegramBotsGetDiagramMessageListOptions,
  extendedTelegramBotsGetDiagramRandomizerListOptions,
  extendedTelegramBotsGetDiagramTemporaryVariableListOptions,
  extendedTelegramBotsGetDiagramTimerListOptions,
  extendedTelegramBotsGetDiagramTriggerListOptions,
} from './queries';

async function loader({ params }: LoaderFunctionArgs): Promise<null> {
  const botID: number = Number(params.telegramBotID);
  const options: Options<{ url: string; path: { telegramBotId: number } }, true> = {
    path: { telegramBotId: botID },
  };

  try {
    await Promise.all([
      queryClient.query(extendedTelegramBotsGetDiagramTriggerListOptions(options)),
      queryClient.query(extendedTelegramBotsGetDiagramMessageListOptions(options)),
      queryClient.query(extendedTelegramBotsGetDiagramConditionListOptions(options)),
      queryClient.query(
        extendedTelegramBotsGetDiagramBackgroundTaskListOptions(options),
      ),
      queryClient.query(extendedTelegramBotsGetDiagramApiRequestListOptions(options)),
      queryClient.query(
        extendedTelegramBotsGetDiagramDatabaseOperationListOptions(options),
      ),
      queryClient.query(extendedTelegramBotsGetDiagramInvoiceListOptions(options)),
      queryClient.query(
        extendedTelegramBotsGetDiagramTemporaryVariableListOptions(options),
      ),
      queryClient.query(extendedTelegramBotsGetDiagramRandomizerListOptions(options)),
      queryClient.query(extendedTelegramBotsGetDiagramTimerListOptions(options)),
      queryClient.query(extendedTelegramBotsGetDiagramActionListOptions(options)),
    ]);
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
