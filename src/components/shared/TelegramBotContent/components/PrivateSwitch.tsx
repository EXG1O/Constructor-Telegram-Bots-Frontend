import React, {
  type ChangeEvent,
  type HTMLAttributes,
  type ReactElement,
  useContext,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import { queryClient } from 'tanstack-query';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import Check from 'components/ui/Check';
import Spinner from 'components/ui/Spinner';
import { createMessageToast } from 'components/ui/ToastContainer';

import BotIDContext from '../contexts/BotIDContext';

import {
  telegramBotsGetTelegramBotQueryKey,
  telegramBotsPartialUpdateTelegramBotMutation,
} from 'api/client/@tanstack/react-query.gen';

export interface PrivateSwitchProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {}

function PrivateSwitch(props: PrivateSwitchProps): ReactElement {
  const { t } = useTranslation('components', {
    keyPrefix: 'telegramBotContent.table.private',
  });

  const botID = useContext(BotIDContext);

  const { data: botIsPrivate } = useSuspenseQuery({
    ...extendedTelegramBotsGetTelegramBotOptions({ path: { id: botID } }),
    select: (data) => data.is_private,
  });

  const mutation = useMutation({
    ...telegramBotsPartialUpdateTelegramBotMutation(),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({
        queryKey: telegramBotsGetTelegramBotQueryKey({ path: { id: botID } }),
      });
      createMessageToast({
        message: t('messages.updateTelegramBotPrivate.success', {
          context: data.is_private ? 'true' : 'false',
        }),
        level: 'success',
      });
    },
    onError: (_error, variables) => {
      createMessageToast({
        message: t('messages.updateTelegramBotPrivate.error', {
          context: variables.body?.is_private ? 'true' : 'false',
        }),
        level: 'error',
      });
    },
  });

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    mutation.mutate({
      path: { id: botID },
      body: { is_private: event.target.checked },
    });
  }

  return !mutation.isPending ? (
    <Check {...props} type='switch' checked={botIsPrivate} onChange={handleChange} />
  ) : (
    <Spinner size='2xs' />
  );
}

export default PrivateSwitch;
