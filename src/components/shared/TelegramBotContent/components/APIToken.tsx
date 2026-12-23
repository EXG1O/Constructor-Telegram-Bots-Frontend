import React, {
  type HTMLAttributes,
  type ReactElement,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Form, Formik, type FormikHelpers } from 'formik';
import { Check, Eye, EyeOff, SquarePen, X } from 'lucide-react';
import { queryClient } from 'tanstack-query';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import FormSimpleInputFeedback from 'components/shared/FormSimpleInputFeedback';
import IconButton from 'components/ui/IconButton';
import Spinner from 'components/ui/Spinner';
import { createMessageToast } from 'components/ui/ToastContainer';

import BotIDContext from '../contexts/BotIDContext';

import { type PatchedTelegramBotRequest, TelegramBotsService } from 'api';
import {
  telegramBotsGetTelegramBotListQueryKey,
  telegramBotsGetTelegramBotQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import cn from 'utils/cn';

type FormValues = Pick<Required<PatchedTelegramBotRequest>, 'api_token'>;

export interface APITokenProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {}

function APIToken({ className, ...props }: APITokenProps): ReactElement {
  const { t } = useTranslation('components', {
    keyPrefix: 'telegramBotContent.table.apiToken',
  });

  const botID = useContext(BotIDContext);

  const { data: botToken } = useSuspenseQuery({
    ...extendedTelegramBotsGetTelegramBotOptions({ path: { id: botID } }),
    select: (data) => data.api_token,
  });

  const [isEditing, setEditing] = useState<boolean>(false);
  const [isShow, setShow] = useState<boolean>(false);

  const formValues = useMemo<FormValues>(() => ({ api_token: botToken }), [botToken]);
  const hiddenToken = useMemo<string>(() => {
    const [id, token] = botToken.split(':');
    return id + ':' + '*'.repeat(token.length);
  }, [botToken]);

  const containerClassName: string = cn(
    'w-full',
    'flex',
    'items-center',
    'gap-2',
    className,
  );

  function handleEditClick(): void {
    setEditing(true);
  }

  function handleCancelClick(): void {
    setEditing(false);
  }

  function handleToggleClick(): void {
    setShow(!isShow);
  }

  async function handleSubmit(
    values: FormValues,
    { setFieldError }: FormikHelpers<FormValues>,
  ): Promise<void> {
    const { error } = await TelegramBotsService.partialUpdateTelegramBot({
      path: { id: botID },
      body: values,
    });

    if (error) {
      for (const item of error.errors) {
        if (!item.attr) continue;
        setFieldError(item.attr, item.detail);
      }
      createMessageToast({
        message: t('messages.updateTelegramBotAPIToken.error'),
        level: 'error',
      });
      return;
    }

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: telegramBotsGetTelegramBotListQueryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: telegramBotsGetTelegramBotQueryKey({ path: { id: botID } }),
      }),
    ]);

    createMessageToast({
      message: t('messages.updateTelegramBotAPIToken.success'),
      level: 'success',
    });
    setEditing(false);
  }

  return isEditing ? (
    <Formik
      initialValues={formValues}
      validateOnBlur={false}
      validateOnChange={false}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting }) =>
        !isSubmitting ? (
          <Form {...props} className={containerClassName}>
            <FormSimpleInputFeedback
              autoFocus
              size='sm'
              name='api_token'
              placeholder={t('inputPlaceholder')}
            />
            <div className='flex gap-0.5'>
              <IconButton type='submit' size='lg' className='text-success'>
                <Check />
              </IconButton>
              <IconButton size='lg' className='text-danger' onClick={handleCancelClick}>
                <X />
              </IconButton>
            </div>
          </Form>
        ) : (
          <Spinner size='2xs' />
        )
      }
    </Formik>
  ) : (
    <div {...props} className={containerClassName}>
      <span className='flex-auto wrap-anywhere'>{isShow ? botToken : hiddenToken}</span>
      <div className='flex gap-1'>
        <IconButton onClick={handleEditClick}>
          <SquarePen />
        </IconButton>
        <IconButton onClick={handleToggleClick}>
          {isShow ? <EyeOff /> : <Eye />}
        </IconButton>
      </div>
    </div>
  );
}

export default APIToken;
