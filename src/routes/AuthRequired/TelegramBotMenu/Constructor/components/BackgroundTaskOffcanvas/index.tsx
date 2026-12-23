import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import { DEFAULT_INTERVAL_BLOCK_FORM_VALUES } from './components/IntervalBlock/defaults';
import type { IntervalBlockFormValues } from './components/IntervalBlock/types';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import type {
  BackgroundTask,
  BackgroundTaskRequestWritable,
  DiagramBackgroundTask,
} from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetBackgroundTaskListQueryKey,
  telegramBotsGetBackgroundTaskOptions,
  telegramBotsGetBackgroundTaskQueryKey,
  telegramBotsGetDiagramBackgroundTaskListQueryKey,
  telegramBotsGetDiagramBackgroundTaskQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramBackgroundTaskOptions } from '../../queries';
import { useBackgroundTaskOffcanvasStore } from './store';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface FormValues extends NameBlockFormValues, IntervalBlockFormValues {}

export interface BackgroundTaskOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
  ...DEFAULT_INTERVAL_BLOCK_FORM_VALUES,
};

function getInitialFormValues(snapshot: BackgroundTask | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { name, interval } = snapshot;

  return { name, interval: interval.toString() };
}

function BackgroundTaskOffcanvas({
  onHide,
  onHidden,
  ...props
}: BackgroundTaskOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'backgroundTaskOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const taskID = useBackgroundTaskOffcanvasStore((state) => state.id);
  const action = useBackgroundTaskOffcanvasStore((state) => state.action);
  const isShow = useBackgroundTaskOffcanvasStore((state) => state.isShow);
  const hideOffcanvas = useBackgroundTaskOffcanvasStore((state) => state.hideOffcanvas);
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const handleSubmit = useBlockFormikSubmit<
    BackgroundTask,
    DiagramBackgroundTask,
    FormValues
  >(
    () => ({
      messages: {
        add: {
          success: t('messages.addBackgroundTask.success'),
          error: t('messages.addBackgroundTask.error'),
        },
        edit: {
          success: t('messages.editBackgroundTask.success'),
          error: t('messages.editBackgroundTask.error'),
        },
      },
      type: NodeType.BackgroundTask,
      action,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramBackgroundTaskOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({ name, interval, x, y }) => {
        const data: BackgroundTaskRequestWritable = {
          name,
          interval: Number(interval),
          x,
          y,
        };

        const result = await (action === 'edit' && taskID
          ? TelegramBotsService.updateBackgroundTask({
              path: { telegramBotId: botID, id: taskID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createBackgroundTask({
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetBackgroundTaskListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramBackgroundTaskListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (taskID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetBackgroundTaskQueryKey({
              path: { telegramBotId: botID, id: taskID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramBackgroundTaskQueryKey({
              path: { telegramBotId: botID, id: taskID },
            }),
          });
        }

        return result.data;
      },
      onHide: handleHide,
    }),
    [i18n.language, botID, taskID, action, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getBackgroundTask.error'),
      level: 'error',
    });
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetBackgroundTaskOptions({
          path: { telegramBotId: botID, id: taskID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(taskID),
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

export default memo(BackgroundTaskOffcanvas);
