import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { useSuspenseQuery } from '@tanstack/react-query';
import { queryClient } from 'tanstack-query';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import { DEFAULT_DESCRIPTION_BLOCK_FORM_VALUES } from './components/DescriptionBlock/defaults';
import type { DescriptionBlockFormValues } from './components/DescriptionBlock/types';
import { DEFAULT_IMAGE_BLOCK_FORM_VALUES } from './components/ImageBlock/defaults';
import type { ImageBlockFormValues } from './components/ImageBlock/types';
import { DEFAULT_PRICE_BLOCK_FORM_VALUES } from './components/PriceBlock/defaults';
import type { PriceBlockFormValues } from './components/PriceBlock/types';
import { DEFAULT_TITLE_BLOCK_FORM_VALUES } from './components/TitleBlock/defaults';
import type { TitleBlockFormValues } from './components/TitleBlock/types';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import type { DiagramInvoice, Invoice, InvoiceRequestWritable } from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetDiagramInvoiceListQueryKey,
  telegramBotsGetDiagramInvoiceQueryKey,
  telegramBotsGetInvoiceListQueryKey,
  telegramBotsGetInvoiceOptions,
  telegramBotsGetInvoiceQueryKey,
  telegramBotsGetTelegramBotQueryKey,
} from 'api/client/@tanstack/react-query.gen';
import fetchFile from 'api/utils/fetchFile';
import formDataBodySerializer from 'api/utils/formDataBodySerializer';

import composeHandlers from 'utils/composeHandlers';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramInvoiceOptions } from '../../queries';
import { useInvoiceOffcanvasStore } from './store';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface Snapshot {
  invoice: Invoice;
  imageFile: File | null;
}

interface FormValues
  extends
    NameBlockFormValues,
    TitleBlockFormValues,
    ImageBlockFormValues,
    DescriptionBlockFormValues,
    PriceBlockFormValues {
  show_image_block: boolean;
}

export interface InvoiceOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
  ...DEFAULT_TITLE_BLOCK_FORM_VALUES,
  ...DEFAULT_IMAGE_BLOCK_FORM_VALUES,
  ...DEFAULT_DESCRIPTION_BLOCK_FORM_VALUES,
  ...DEFAULT_PRICE_BLOCK_FORM_VALUES,

  show_image_block: false,
};

function getInitialFormValues(snapshot: Snapshot | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { invoice, imageFile } = snapshot;
  const [price] = invoice.prices;

  return {
    name: invoice.name,
    title: invoice.title,
    description: invoice.description,
    image: invoice.image
      ? {
          file: imageFile,
          file_url: imageFile && URL.createObjectURL(imageFile),
          from_url: invoice.image.from_url ?? null,
        }
      : null,
    price: { label: price.label, amount: price.amount.toString() },
    show_image_block: Boolean(invoice.image),
  };
}

function InvoiceOffcanvas({
  onHide,
  onHidden,
  ...props
}: InvoiceOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'invoiceOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const invoiceID = useInvoiceOffcanvasStore((state) => state.id);
  const action = useInvoiceOffcanvasStore((state) => state.action);
  const isShow = useInvoiceOffcanvasStore((state) => state.isShow);
  const hideOffcanvas = useInvoiceOffcanvasStore((state) => state.hideOffcanvas);
  const setUsedStorageSize = useInvoiceOffcanvasStore(
    (state) => state.setUsedStorageSize,
  );
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const { data: bot } = useSuspenseQuery({
    ...extendedTelegramBotsGetTelegramBotOptions({ path: { id: botID } }),
    select: ({ storage_size, used_storage_size }) => ({
      storage_size,
      used_storage_size,
    }),
  });

  const handleSubmit = useBlockFormikSubmit<Invoice, DiagramInvoice, FormValues>(
    () => ({
      messages: {
        add: {
          success: t('messages.addInvoice.success'),
          error: t('messages.addInvoice.error'),
        },
        edit: {
          success: t('messages.editInvoice.success'),
          error: t('messages.editInvoice.error'),
        },
      },
      type: NodeType.Invoice,
      action,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramInvoiceOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({
        name,
        title,
        description,
        image,
        price,
        show_image_block,
        x,
        y,
      }) => {
        const data: InvoiceRequestWritable = {
          name,
          title,
          description,
          image:
            show_image_block && image
              ? { file: image.file, from_url: image.from_url }
              : null,
          prices: [{ label: price.label, amount: Number(price.amount) }],
          x,
          y,
        };

        const result = await (action === 'edit' && invoiceID
          ? TelegramBotsService.updateInvoice({
              ...formDataBodySerializer,
              path: { telegramBotId: botID, id: invoiceID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createInvoice({
              ...formDataBodySerializer,
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        if (result.data) {
          await queryClient.invalidateQueries({
            queryKey: telegramBotsGetTelegramBotQueryKey({ path: { id: botID } }),
          });
        }

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetInvoiceListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramInvoiceListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (invoiceID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetInvoiceQueryKey({
              path: { telegramBotId: botID, id: invoiceID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramInvoiceQueryKey({
              path: { telegramBotId: botID, id: invoiceID },
            }),
          });
        }

        return result.data;
      },
      normalizeFieldName: (fieldName) => fieldName.replace(/^prices\.0/, 'price'),
      onHide: handleHide,
    }),
    [i18n.language, botID, invoiceID, action, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getInvoice.error'),
      level: 'error',
    });
  }

  async function prepareSnapshot(invoice: Invoice): Promise<Snapshot> {
    const imageFile: File | null =
      invoice.image?.url && invoice.image.name
        ? await fetchFile(invoice.image.url, invoice.image.name)
        : null;

    if (imageFile) {
      setUsedStorageSize(bot.used_storage_size - imageFile.size);
    }

    return { invoice, imageFile };
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetInvoiceOptions({
          path: { telegramBotId: botID, id: invoiceID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(invoiceID),
      }}
      prepareSnapshot={prepareSnapshot}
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

export default memo(InvoiceOffcanvas);
