import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import {
  DEFAULT_COMMAND,
  DEFAULT_COMMAND_BLOCK_FORM_VALUES,
} from './components/CommandBlock/defaults';
import type { CommandBlockFormValues } from './components/CommandBlock/types';
import {
  DEFAULT_MESSAGE,
  DEFAULT_MESSAGE_BLOCK_FORM_VALUES,
} from './components/MessageBlock/defaults';
import type { MessageBlockFormValues } from './components/MessageBlock/types';
import {
  DEFAULT_START_COMMAND,
  DEFAULT_START_COMMAND_BLOCK_FORM_VALUES,
} from './components/StartCommandBlock/defaults';
import type { StartCommandBlockFormValues } from './components/StartCommandBlock/types';
import {
  DEFAULT_TYPE,
  DEFAULT_TYPE_BLOCK_FORM_VALUES,
} from './components/TypeBlock/defaults';
import { Type, type TypeBlockFormValues } from './components/TypeBlock/types';
import {
  DEFAULT_WEBHOOK,
  DEFAULT_WEBHOOK_BLOCK_FORM_VALUES,
} from './components/WebhookBlock/defaults';
import type { WebhookBlockFormValues } from './components/WebhookBlock/types';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import type { DiagramTrigger, Trigger, TriggerRequestWritable } from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetDiagramTriggerListQueryKey,
  telegramBotsGetDiagramTriggerQueryKey,
  telegramBotsGetTriggerListQueryKey,
  telegramBotsGetTriggerOptions,
  telegramBotsGetTriggerQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramTriggerOptions } from '../../queries';
import { useTriggerOffcanvasStore } from './store';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface FormValues
  extends
    NameBlockFormValues,
    TypeBlockFormValues,
    StartCommandBlockFormValues,
    CommandBlockFormValues,
    MessageBlockFormValues,
    WebhookBlockFormValues {}

export interface TriggerOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
  ...DEFAULT_TYPE_BLOCK_FORM_VALUES,
  ...DEFAULT_START_COMMAND_BLOCK_FORM_VALUES,
  ...DEFAULT_COMMAND_BLOCK_FORM_VALUES,
  ...DEFAULT_MESSAGE_BLOCK_FORM_VALUES,
  ...DEFAULT_WEBHOOK_BLOCK_FORM_VALUES,
};

function getInitialFormValues(snapshot: Trigger | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { name, command, message, webhook } = snapshot;

  return {
    name,
    type: command
      ? command.command === 'start'
        ? Type.StartCommand
        : Type.Command
      : message
        ? message.text
          ? Type.Message
          : Type.AnyMessage
        : webhook
          ? Type.Webhook
          : DEFAULT_TYPE,
    start_command:
      command && command.command === 'start'
        ? {
            payload: command.payload ?? DEFAULT_START_COMMAND.payload,
            description: command.description ?? DEFAULT_START_COMMAND.description,
          }
        : DEFAULT_START_COMMAND,
    command:
      command && command.command !== 'start'
        ? {
            command: command.command,
            description: command.description ?? DEFAULT_COMMAND.description,
          }
        : DEFAULT_COMMAND,
    message: message ? { text: message.text ?? DEFAULT_MESSAGE.text } : DEFAULT_MESSAGE,
    webhook: webhook ?? DEFAULT_WEBHOOK,
    show_start_command_payload: Boolean(command?.payload),
    show_start_command_description: Boolean(command?.description),
    show_command_description: Boolean(command?.description),
  };
}

function TriggerOffcanvas({
  onHide,
  onHidden,
  ...props
}: TriggerOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'triggerOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const triggerID = useTriggerOffcanvasStore((state) => state.id);
  const action = useTriggerOffcanvasStore((state) => state.action);
  const isShow = useTriggerOffcanvasStore((state) => state.isShow);
  const showOffcanvas = useTriggerOffcanvasStore((state) => state.showOffcanvas);
  const hideOffcanvas = useTriggerOffcanvasStore((state) => state.hideOffcanvas);
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const handleSubmit = useBlockFormikSubmit<Trigger, DiagramTrigger, FormValues>(
    () => ({
      messages: {
        add: {
          success: t('messages.addTrigger.success'),
          error: t('messages.addTrigger.error'),
        },
        edit: {
          success: t('messages.editTrigger.success'),
          error: t('messages.editTrigger.error'),
        },
      },
      type: NodeType.Trigger,
      action,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramTriggerOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({
        name,
        type,
        start_command,
        command,
        message,
        show_start_command_payload,
        show_start_command_description,
        show_command_description,
        x,
        y,
      }) => {
        const data: TriggerRequestWritable = {
          name,
          command:
            type === Type.StartCommand
              ? {
                  command: 'start',
                  payload: show_start_command_payload ? start_command.payload : null,
                  description: show_start_command_description
                    ? start_command.description
                    : null,
                }
              : type === Type.Command
                ? {
                    command: command.command,
                    payload: null,
                    description: show_command_description ? command.description : null,
                  }
                : null,
          message:
            type === Type.Message
              ? message
              : type === Type.AnyMessage
                ? { text: null }
                : null,
          webhook: type === Type.Webhook ? {} : null,
          x,
          y,
        };

        const result = await (action === 'edit' && triggerID
          ? TelegramBotsService.updateTrigger({
              path: { telegramBotId: botID, id: triggerID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createTrigger({
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetTriggerListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramTriggerListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (triggerID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetTriggerQueryKey({
              path: { telegramBotId: botID, id: triggerID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramTriggerQueryKey({
              path: { telegramBotId: botID, id: triggerID },
            }),
          });
        }

        return result.data;
      },
      onHide: (id, { type }) => {
        if (action === 'add' && type === Type.Webhook) {
          showOffcanvas(id);
        } else {
          handleHide();
        }
      },
    }),
    [i18n.language, botID, triggerID, action, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getTrigger.error'),
      level: 'error',
    });
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetTriggerOptions({
          path: { telegramBotId: botID, id: triggerID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(triggerID),
      }}
      getInitialValues={getInitialFormValues}
      onQueryError={handleQueryError}
      validateOnBlur={false}
      validateOnChange={false}
      onSubmit={handleSubmit}
    >
      {({ formik, isLoading }) => (
        <Offcanvas
          {...props}
          show={isShow}
          loading={isLoading}
          onHide={handleHide}
          onHidden={composeHandlers(formik.resetForm, onHidden)}
        >
          <Offcanvas.Header closeButton>
            <Offcanvas.Title>
              {t('title', { context: action as 'add' | 'edit' })}
            </Offcanvas.Title>
          </Offcanvas.Header>
          <Suspense fallback={!isLoading && <Offcanvas.Loading />}>
            <OffcanvasContent />
          </Suspense>
        </Offcanvas>
      )}
    </QueryFormik>
  );
}

export default memo(TriggerOffcanvas);
