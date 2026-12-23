import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import { DEFAULT_PART } from './components/PartsBlock/components/PartItem/defaults';
import { DEFAULT_PARTS_BLOCK_FORM_VALUES } from './components/PartsBlock/defaults';
import type { PartsBlockFormValues } from './components/PartsBlock/types';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import type {
  Condition,
  ConditionPartNextPartOperator,
  ConditionPartType,
  ConditionRequestWritable,
  DiagramCondition,
} from 'api';
import { type ConditionPartOperatorType, TelegramBotsService } from 'api';
import {
  telegramBotsGetConditionListQueryKey,
  telegramBotsGetConditionOptions,
  telegramBotsGetConditionQueryKey,
  telegramBotsGetDiagramConditionListQueryKey,
  telegramBotsGetDiagramConditionQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramConditionOptions } from '../../queries';
import { useConditionOffcanvasStore } from './store';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface FormValues extends NameBlockFormValues, PartsBlockFormValues {}

export interface ConditionOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
  ...DEFAULT_PARTS_BLOCK_FORM_VALUES,
};

function getInitialFormValues(snapshot: Condition | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { name, parts } = snapshot;

  return {
    name,
    parts: parts.map(
      ({ id, type, first_value, operator, second_value, next_part_operator }) => ({
        id,
        type,
        first_value,
        operator,
        second_value,
        next_part_operator: next_part_operator || DEFAULT_PART.next_part_operator,
      }),
    ),
  };
}

function ConditionOffcanvas({
  onHide,
  onHidden,
  ...props
}: ConditionOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'conditionOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const conditionID = useConditionOffcanvasStore((state) => state.id);
  const action = useConditionOffcanvasStore((state) => state.action);
  const isShow = useConditionOffcanvasStore((state) => state.isShow);
  const hideOffcanvas = useConditionOffcanvasStore((state) => state.hideOffcanvas);
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const handleSubmit = useBlockFormikSubmit<Condition, DiagramCondition, FormValues>(
    () => ({
      messages: {
        add: {
          success: t('messages.addCondition.success'),
          error: t('messages.addCondition.error'),
        },
        edit: {
          success: t('messages.editCondition.success'),
          error: t('messages.editCondition.error'),
        },
      },
      type: NodeType.Condition,
      action,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramConditionOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({ name, parts, x, y }) => {
        const data: ConditionRequestWritable = {
          name,
          parts: parts.map(
            ({
              id,
              type,
              first_value,
              operator,
              second_value,
              next_part_operator,
            }) => ({
              id,
              type: type as ConditionPartType,
              first_value,
              operator: operator as ConditionPartOperatorType,
              second_value,
              next_part_operator:
                next_part_operator !== 'null'
                  ? (next_part_operator as ConditionPartNextPartOperator)
                  : null,
            }),
          ),
          x,
          y,
        };

        const result = await (action === 'edit' && conditionID
          ? TelegramBotsService.updateCondition({
              path: { telegramBotId: botID, id: conditionID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createCondition({
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetConditionListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramConditionListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (conditionID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetConditionQueryKey({
              path: { telegramBotId: botID, id: conditionID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramConditionQueryKey({
              path: { telegramBotId: botID, id: conditionID },
            }),
          });
        }

        return result.data;
      },
      onHide: handleHide,
    }),
    [i18n.language, botID, conditionID, action, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getCondition.error'),
      level: 'error',
    });
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetConditionOptions({
          path: { telegramBotId: botID, id: conditionID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(conditionID),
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

export default memo(ConditionOffcanvas);
