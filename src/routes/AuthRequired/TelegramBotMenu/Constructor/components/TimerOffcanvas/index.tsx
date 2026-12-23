import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import { DEFAULT_DURATION_BLOCK_FORM_VALUES } from './components/DurationBlock/defaults';
import type { DurationBlockFormValues } from './components/DurationBlock/types';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import type { DiagramTimer, Timer, TimerRequestWritable } from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetDiagramTimerListQueryKey,
  telegramBotsGetDiagramTimerQueryKey,
  telegramBotsGetTimerListQueryKey,
  telegramBotsGetTimerOptions,
  telegramBotsGetTimerQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramTimerOptions } from '../../queries';
import { useTimerOffcanvasStore } from './store';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface FormValues extends NameBlockFormValues, DurationBlockFormValues {}

export interface TimerOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
  ...DEFAULT_DURATION_BLOCK_FORM_VALUES,
};

function getInitialFormValues(snapshot: Timer | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { name, duration_seconds } = snapshot;

  return { name, duration: duration_seconds };
}

function TimerOffcanvas({
  onHide,
  onHidden,
  ...props
}: TimerOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'timerOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const timerID = useTimerOffcanvasStore((state) => state.id);
  const action = useTimerOffcanvasStore((state) => state.action);
  const isShow = useTimerOffcanvasStore((state) => state.isShow);
  const hideOffcanvas = useTimerOffcanvasStore((state) => state.hideOffcanvas);
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const handleSubmit = useBlockFormikSubmit<Timer, DiagramTimer, FormValues>(
    () => ({
      messages: {
        add: {
          success: t('messages.addTimer.success'),
          error: t('messages.addTimer.error'),
        },
        edit: {
          success: t('messages.editTimer.success'),
          error: t('messages.editTimer.error'),
        },
      },
      type: NodeType.Timer,
      action,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramTimerOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({ name, duration, x, y }) => {
        const data: TimerRequestWritable = {
          name,
          duration_seconds: duration,
          x,
          y,
        };

        const result = await (action === 'edit' && timerID
          ? TelegramBotsService.updateTimer({
              path: { telegramBotId: botID, id: timerID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createTimer({
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetTimerListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramTimerListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (timerID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetTimerQueryKey({
              path: { telegramBotId: botID, id: timerID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramTimerQueryKey({
              path: { telegramBotId: botID, id: timerID },
            }),
          });
        }

        return result.data;
      },
      normalizeFieldName: (fieldName) =>
        fieldName.replace('duration_seconds', 'duration'),
      onHide: handleHide,
    }),
    [i18n.language, botID, timerID, action, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getTimer.error'),
      level: 'error',
    });
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetTimerOptions({
          path: { telegramBotId: botID, id: timerID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(timerID),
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

export default memo(TimerOffcanvas);
