import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import type { DiagramRandomizer, Randomizer, RandomizerRequestWritable } from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetDiagramRandomizerListQueryKey,
  telegramBotsGetDiagramRandomizerQueryKey,
  telegramBotsGetRandomizerListQueryKey,
  telegramBotsGetRandomizerOptions,
  telegramBotsGetRandomizerQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramRandomizerOptions } from '../../queries';
import { useRandomizerOffcanvasStore } from './store';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface FormValues extends NameBlockFormValues {}

export interface RandomizerOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
};

function getInitialFormValues(snapshot: Randomizer | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { name } = snapshot;

  return { name };
}

function RandomizerOffcanvas({
  onHide,
  onHidden,
  ...props
}: RandomizerOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'randomizerOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const randomizerID = useRandomizerOffcanvasStore((state) => state.id);
  const action = useRandomizerOffcanvasStore((state) => state.action);
  const isShow = useRandomizerOffcanvasStore((state) => state.isShow);
  const hideOffcanvas = useRandomizerOffcanvasStore((state) => state.hideOffcanvas);
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const handleSubmit = useBlockFormikSubmit<Randomizer, DiagramRandomizer, FormValues>(
    () => ({
      messages: {
        add: {
          success: t('messages.addRandomizer.success'),
          error: t('messages.addRandomizer.error'),
        },
        edit: {
          success: t('messages.editRandomizer.success'),
          error: t('messages.editRandomizer.error'),
        },
      },
      type: NodeType.Randomizer,
      action,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramRandomizerOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({ name, x, y }) => {
        const data: RandomizerRequestWritable = { name, x, y };

        const result = await (action === 'edit' && randomizerID
          ? TelegramBotsService.updateRandomizer({
              path: { telegramBotId: botID, id: randomizerID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createRandomizer({
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetRandomizerListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramRandomizerListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (randomizerID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetRandomizerQueryKey({
              path: { telegramBotId: botID, id: randomizerID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramRandomizerQueryKey({
              path: { telegramBotId: botID, id: randomizerID },
            }),
          });
        }

        return result.data;
      },
      onHide: handleHide,
    }),
    [i18n.language, botID, randomizerID, action, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getRandomizer.error'),
      level: 'error',
    });
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetRandomizerOptions({
          path: { telegramBotId: botID, id: randomizerID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(randomizerID),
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

export default memo(RandomizerOffcanvas);
