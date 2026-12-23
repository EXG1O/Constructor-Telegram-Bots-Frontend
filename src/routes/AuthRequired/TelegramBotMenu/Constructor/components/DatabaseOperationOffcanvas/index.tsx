import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import {
  DEFAULT_CREATE_BLOCK_FORM_VALUES,
  DEFAULT_CREATE_OPERATION,
} from './components/CreateBlock/defaults';
import type { CreateBlockFormValues } from './components/CreateBlock/types';
import {
  DEFAULT_TYPE,
  DEFAULT_TYPE_BLOCK_FORM_VALUES,
} from './components/TypeBlock/defaults';
import { Type, type TypeBlockFormValues } from './components/TypeBlock/types';
import {
  DEFAULT_UPDATE_BLOCK_FORM_VALUES,
  DEFAULT_UPDATE_OPERATION,
} from './components/UpdateBlock/defaults';
import type { UpdateBlockFormValues } from './components/UpdateBlock/types';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import type {
  DatabaseOperation,
  DatabaseOperationRequestWritable,
  DiagramDatabaseOperation,
} from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetDatabaseOperationListQueryKey,
  telegramBotsGetDatabaseOperationOptions,
  telegramBotsGetDatabaseOperationQueryKey,
  telegramBotsGetDiagramDatabaseOperationListQueryKey,
  telegramBotsGetDiagramDatabaseOperationQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';
import safeParseJSON from 'utils/safeParseJSON';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramDatabaseOperationOptions } from '../../queries';
import { useDatabaseOperationOffcanvasStore } from './store';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface FormValues
  extends
    NameBlockFormValues,
    TypeBlockFormValues,
    CreateBlockFormValues,
    UpdateBlockFormValues {}

export interface DatabaseOperationOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
  ...DEFAULT_TYPE_BLOCK_FORM_VALUES,
  ...DEFAULT_CREATE_BLOCK_FORM_VALUES,
  ...DEFAULT_UPDATE_BLOCK_FORM_VALUES,
};

function getInitialFormValues(snapshot: DatabaseOperation | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { name, create_operation, update_operation } = snapshot;

  return {
    name,
    type: create_operation
      ? Type.Create
      : update_operation
        ? Type.Update
        : DEFAULT_TYPE,
    create_operation: create_operation
      ? { data: JSON.stringify(create_operation.data, null, 2) }
      : DEFAULT_CREATE_OPERATION,
    update_operation: update_operation
      ? {
          overwrite: update_operation.overwrite ?? DEFAULT_UPDATE_OPERATION.overwrite,
          lookup_field_name: update_operation.lookup_field_name,
          lookup_field_value: update_operation.lookup_field_value,
          create_if_not_found:
            update_operation.create_if_not_found ??
            DEFAULT_UPDATE_OPERATION.create_if_not_found,
          new_data: JSON.stringify(update_operation.new_data, null, 2),
        }
      : DEFAULT_UPDATE_OPERATION,
  };
}

function DatabaseOperationOffcanvas({
  onHide,
  onHidden,
  ...props
}: DatabaseOperationOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'databaseOperationOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const operationID = useDatabaseOperationOffcanvasStore((state) => state.id);
  const action = useDatabaseOperationOffcanvasStore((state) => state.action);
  const isShow = useDatabaseOperationOffcanvasStore((state) => state.isShow);
  const hideOffcanvas = useDatabaseOperationOffcanvasStore(
    (state) => state.hideOffcanvas,
  );
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const handleSubmit = useBlockFormikSubmit<
    DatabaseOperation,
    DiagramDatabaseOperation,
    FormValues
  >(
    () => ({
      messages: {
        add: {
          success: t('messages.addDatabaseOperation.success'),
          error: t('messages.addDatabaseOperation.error'),
        },
        edit: {
          success: t('messages.editDatabaseOperation.success'),
          error: t('messages.editDatabaseOperation.error'),
        },
      },
      type: NodeType.DatabaseOperation,
      action,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramDatabaseOperationOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({ name, type, create_operation, update_operation, x, y }) => {
        const data: DatabaseOperationRequestWritable = {
          name,
          create_operation:
            type === Type.Create
              ? { data: safeParseJSON(create_operation.data) }
              : null,
          update_operation:
            type === Type.Update
              ? {
                  overwrite: update_operation.overwrite,
                  lookup_field_name: update_operation.lookup_field_name,
                  lookup_field_value: update_operation.lookup_field_value,
                  create_if_not_found: update_operation.create_if_not_found,
                  new_data: safeParseJSON(update_operation.new_data),
                }
              : null,
          x,
          y,
        };

        const result = await (action === 'edit' && operationID
          ? TelegramBotsService.updateDatabaseOperation({
              path: { telegramBotId: botID, id: operationID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createDatabaseOperation({
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDatabaseOperationListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramDatabaseOperationListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (operationID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDatabaseOperationQueryKey({
              path: { telegramBotId: botID, id: operationID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramDatabaseOperationQueryKey({
              path: { telegramBotId: botID, id: operationID },
            }),
          });
        }

        return result.data;
      },
      onHide: handleHide,
    }),
    [i18n.language, botID, operationID, action, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getDatabaseOperation.error'),
      level: 'error',
    });
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetDatabaseOperationOptions({
          path: { telegramBotId: botID, id: operationID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(operationID),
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

export default memo(DatabaseOperationOffcanvas);
