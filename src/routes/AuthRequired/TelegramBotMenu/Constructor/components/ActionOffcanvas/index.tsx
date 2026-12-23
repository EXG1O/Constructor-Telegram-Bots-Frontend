import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import {
  DEFAULT_MESSAGE_DELETION,
  DEFAULT_MESSAGE_DELETION_BLOCK_FORM_VALUES,
} from './components/MessageDeletionBlock/defaults';
import type { MessageDeletionBlockFormValues } from './components/MessageDeletionBlock/types';
import {
  DEFAULT_TYPE,
  DEFAULT_TYPE_BLOCK_FORM_VALUES,
} from './components/TypeBlock/defaults';
import { Type } from './components/TypeBlock/enums';
import type { TypeBlockFormValues } from './components/TypeBlock/types';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import type { Action, ActionRequestWritable, DiagramAction } from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetActionListQueryKey,
  telegramBotsGetActionOptions,
  telegramBotsGetActionQueryKey,
  telegramBotsGetDiagramActionListQueryKey,
  telegramBotsGetDiagramActionQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramActionOptions } from '../../queries';
import { useActionOffcanvasStore } from './store';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface FormValues
  extends NameBlockFormValues, TypeBlockFormValues, MessageDeletionBlockFormValues {}

export interface ActionOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
  ...DEFAULT_TYPE_BLOCK_FORM_VALUES,
  ...DEFAULT_MESSAGE_DELETION_BLOCK_FORM_VALUES,
};

function getInitialFormValues(snapshot: Action | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { name, message_deletion } = snapshot;

  return {
    name,
    type: message_deletion ? Type.MessageDeletion : DEFAULT_TYPE,
    message_deletion: message_deletion ?? DEFAULT_MESSAGE_DELETION,
  };
}

function ActionOffcanvas({
  onHide,
  onHidden,
  ...props
}: ActionOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'actionOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const actionID = useActionOffcanvasStore((state) => state.id);
  const objectAction = useActionOffcanvasStore((state) => state.objectAction);
  const isShow = useActionOffcanvasStore((state) => state.isShow);
  const hideOffcanvas = useActionOffcanvasStore((state) => state.hideOffcanvas);
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const handleSubmit = useBlockFormikSubmit<Action, DiagramAction, FormValues>(
    () => ({
      messages: {
        add: {
          success: t('messages.addAction.success'),
          error: t('messages.addAction.error'),
        },
        edit: {
          success: t('messages.editAction.success'),
          error: t('messages.editAction.error'),
        },
      },
      type: NodeType.Action,
      action: objectAction,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramActionOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({ name, type, message_deletion, x, y }) => {
        const data: ActionRequestWritable = {
          name,
          message_deletion: type === Type.MessageDeletion ? message_deletion : null,
          x,
          y,
        };

        const result = await (objectAction === 'edit' && actionID
          ? TelegramBotsService.updateAction({
              path: { telegramBotId: botID, id: actionID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createAction({
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetActionListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramActionListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (actionID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetActionQueryKey({
              path: { telegramBotId: botID, id: actionID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramActionQueryKey({
              path: { telegramBotId: botID, id: actionID },
            }),
          });
        }

        return result.data;
      },
      onHide: handleHide,
    }),
    [i18n.language, botID, actionID, objectAction, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getAction.error'),
      level: 'error',
    });
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetActionOptions({
          path: { telegramBotId: botID, id: actionID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(actionID),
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
              {t('title', { context: objectAction as 'add' | 'edit' })}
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

export default memo(ActionOffcanvas);
