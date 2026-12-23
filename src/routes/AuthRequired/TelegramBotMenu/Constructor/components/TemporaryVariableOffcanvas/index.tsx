import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import { DEFAULT_VALUE_BLOCK_FORM_VALUES } from './components/ValueBlock/defaults';
import type { ValueBlockFormValues } from './components/ValueBlock/types';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import type {
  DiagramTemporaryVariable,
  TemporaryVariable,
  TemporaryVariableRequestWritable,
} from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetDiagramTemporaryVariableListQueryKey,
  telegramBotsGetDiagramTemporaryVariableQueryKey,
  telegramBotsGetTemporaryVariableListQueryKey,
  telegramBotsGetTemporaryVariableOptions,
  telegramBotsGetTemporaryVariableQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramTemporaryVariableOptions } from '../../queries';
import { useTemporaryVariableOffcanvasStore } from './store';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface FormValues extends NameBlockFormValues, ValueBlockFormValues {}

export interface TemporaryVariableFormOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
  ...DEFAULT_VALUE_BLOCK_FORM_VALUES,
};

function getInitialFormValues(snapshot: TemporaryVariable | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { name, value } = snapshot;

  return { name, value };
}

function TemporaryVariableOffcanvas({
  onHide,
  onHidden,
  ...props
}: TemporaryVariableFormOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'temporaryVariableOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const variableID = useTemporaryVariableOffcanvasStore((state) => state.id);
  const action = useTemporaryVariableOffcanvasStore((state) => state.action);
  const isShow = useTemporaryVariableOffcanvasStore((state) => state.isShow);
  const hideOffcanvas = useTemporaryVariableOffcanvasStore(
    (state) => state.hideOffcanvas,
  );
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const handleSubmit = useBlockFormikSubmit<
    TemporaryVariable,
    DiagramTemporaryVariable,
    FormValues
  >(
    () => ({
      messages: {
        add: {
          success: t('messages.addTemporaryVariable.success'),
          error: t('messages.addTemporaryVariable.error'),
        },
        edit: {
          success: t('messages.editTemporaryVariable.success'),
          error: t('messages.editTemporaryVariable.error'),
        },
      },
      type: NodeType.TemporaryVariable,
      action,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramTemporaryVariableOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({ name, value, x, y }) => {
        const data: TemporaryVariableRequestWritable = { name, value, x, y };

        const result = await (action === 'edit' && variableID
          ? TelegramBotsService.updateTemporaryVariable({
              path: { telegramBotId: botID, id: variableID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createTemporaryVariable({
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetTemporaryVariableListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramTemporaryVariableListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (variableID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetTemporaryVariableQueryKey({
              path: { telegramBotId: botID, id: variableID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramTemporaryVariableQueryKey({
              path: { telegramBotId: botID, id: variableID },
            }),
          });
        }

        return result.data;
      },
      onHide: handleHide,
    }),
    [i18n.language, botID, variableID, action, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getTemporaryVariable.error'),
      level: 'error',
    });
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetTemporaryVariableOptions({
          path: { telegramBotId: botID, id: variableID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(variableID),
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

export default memo(TemporaryVariableOffcanvas);
