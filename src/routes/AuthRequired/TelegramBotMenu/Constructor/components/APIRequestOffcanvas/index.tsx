import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import {
  DEFAULT_BODY,
  DEFAULT_BODY_BLOCK_FORM_VALUES,
} from './components/BodyBlock/defaults';
import type { BodyBlockFormValues } from './components/BodyBlock/types';
import {
  DEFAULT_HEADERS,
  DEFAULT_HEADERS_BLOCK_FORM_VALUES,
} from './components/HeadersBlock/defaults';
import type { HeadersBlockFormValues } from './components/HeadersBlock/types';
import {
  DEFAULT_METHOD,
  DEFAULT_METHOD_BLOCK_FORM_VALUES,
} from './components/MethodBlock/defaults';
import type { MethodBlockFormValues } from './components/MethodBlock/types';
import { DEFAULT_URL_BLOCK_FORM_VALUES } from './components/URLBlock/defaults';
import type { URLBlockFormValues } from './components/URLBlock/types';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import type { ApiRequest, ApiRequestRequestWritable, DiagramApiRequest } from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetApiRequestListQueryKey,
  telegramBotsGetApiRequestOptions,
  telegramBotsGetApiRequestQueryKey,
  telegramBotsGetDiagramApiRequestListQueryKey,
  telegramBotsGetDiagramApiRequestQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';
import safeParseJSON from 'utils/safeParseJSON';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramApiRequestOptions } from '../../queries';
import { useAPIRequestOffcanvasStore } from './store';
import { isBodyMethod } from './utils';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface FormValues
  extends
    NameBlockFormValues,
    URLBlockFormValues,
    MethodBlockFormValues,
    HeadersBlockFormValues,
    BodyBlockFormValues {}

export interface APIRequestOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
  ...DEFAULT_URL_BLOCK_FORM_VALUES,
  ...DEFAULT_METHOD_BLOCK_FORM_VALUES,
  ...DEFAULT_HEADERS_BLOCK_FORM_VALUES,
  ...DEFAULT_BODY_BLOCK_FORM_VALUES,
};

function getInitialFormValues(snapshot: ApiRequest | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { name, url, method, headers, body } = snapshot;

  return {
    name,
    url,
    method: method || DEFAULT_METHOD,
    headers: headers
      ? Object.entries(headers).map(([key, value]) => ({
          key,
          value: value as string,
        }))
      : DEFAULT_HEADERS,
    body: body ? JSON.stringify(body, null, 2) : DEFAULT_BODY,
  };
}

function APIRequestOffcanvas({
  onHide,
  onHidden,
  ...props
}: APIRequestOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'apiRequestOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const requestID = useAPIRequestOffcanvasStore((state) => state.id);
  const action = useAPIRequestOffcanvasStore((state) => state.action);
  const isShow = useAPIRequestOffcanvasStore((state) => state.isShow);
  const hideOffcanvas = useAPIRequestOffcanvasStore((state) => state.hideOffcanvas);
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const handleSubmit = useBlockFormikSubmit<ApiRequest, DiagramApiRequest, FormValues>(
    () => ({
      messages: {
        add: {
          success: t('messages.addAPIRequest.success'),
          error: t('messages.addAPIRequest.error'),
        },
        edit: {
          success: t('messages.editAPIRequest.success'),
          error: t('messages.editAPIRequest.error'),
        },
      },
      type: NodeType.ApiRequest,
      action,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramApiRequestOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({ name, url, method, headers, body, x, y }) => {
        const data: ApiRequestRequestWritable = {
          name,
          url,
          method,
          headers: Object.fromEntries(headers.map(({ key, value }) => [key, value])),
          body: isBodyMethod(method) ? safeParseJSON(body) : null,
          x,
          y,
        };

        const result = await (action === 'edit' && requestID
          ? TelegramBotsService.updateApiRequest({
              path: { telegramBotId: botID, id: requestID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createApiRequest({
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetApiRequestListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramApiRequestListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (requestID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetApiRequestQueryKey({
              path: { telegramBotId: botID, id: requestID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramApiRequestQueryKey({
              path: { telegramBotId: botID, id: requestID },
            }),
          });
        }

        return result.data;
      },
      onHide: handleHide,
    }),
    [i18n.language, botID, requestID, action, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getAPIRequest.error'),
      level: 'error',
    });
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetApiRequestOptions({
          path: { telegramBotId: botID, id: requestID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(requestID),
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

export default memo(APIRequestOffcanvas);
