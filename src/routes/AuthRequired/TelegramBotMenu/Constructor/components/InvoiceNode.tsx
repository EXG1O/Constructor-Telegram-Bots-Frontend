import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { queryOptions } from '@tanstack/react-query';
import {
  type Node as RFNode,
  type NodeProps as RFNodeProps,
  useReactFlow,
} from '@xyflow/react';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import { useConfirmModalStore } from 'components/shared/ConfirmModal/store';
import { createMessageToast } from 'components/ui/ToastContainer';

import { useInvoiceOffcanvasStore } from './InvoiceOffcanvas/store';
import Node from './Node';
import type { NodeHandleProps } from './Node/components/NodeHandle';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useNodeDuplicate from './Node/hooks/useNodeDuplicate';

import {
  ConnectionHandlePosition,
  type DiagramInvoice,
  TelegramBotsService,
} from 'api';
import {
  telegramBotsGetDiagramInvoiceListQueryKey,
  telegramBotsGetDiagramInvoiceQueryKey,
  telegramBotsGetInvoiceListQueryKey,
  telegramBotsGetInvoiceOptions,
  telegramBotsGetInvoiceQueryKey,
} from 'api/client/@tanstack/react-query.gen';
import fetchFile from 'api/utils/fetchFile';
import formDataBodySerializer from 'api/utils/formDataBodySerializer';

import type { NodeType } from '../enums';
import { extendedTelegramBotsGetDiagramInvoiceOptions } from '../queries';

export interface InvoiceNodeProps extends RFNodeProps<
  RFNode<DiagramInvoice, typeof NodeType.Invoice>
> {}

function InvoiceNode({
  id,
  type,
  positionAbsoluteX,
  positionAbsoluteY,
  data: invoice,
}: InvoiceNodeProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'nodes.invoice' },
  );

  const reactFlow = useReactFlow();

  const botID = useRequireTelegramBotID();

  const showEditInvoiceOffcanvas = useInvoiceOffcanvasStore(
    (state) => state.showOffcanvas,
  );

  const showConfirmModal = useConfirmModalStore((state) => state.showModal);
  const hideConfirmModal = useConfirmModalStore((state) => state.hideModal);
  const setLoadingConfirmModal = useConfirmModalStore((state) => state.setLoading);

  const handleDuplicate = useNodeDuplicate(
    () => ({
      title: t('duplicateModal.title'),
      text: t('duplicateModal.text'),
      messages: {
        success: t('messages.duplicate.success'),
        error: t('messages.duplicate.error'),
      },
      nodeID: id,
      type,
      x: positionAbsoluteX,
      y: positionAbsoluteY,
      blockQueryOptions: queryOptions({
        ...telegramBotsGetInvoiceOptions({
          path: { telegramBotId: botID, id: invoice.id },
        }),
        staleTime: 1000 * 60 * 5,
      }),
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramInvoiceOptions({
          path: { telegramBotId: botID, id },
        }),
      createBlock: async ({ image, ...data }) => {
        const result = await TelegramBotsService.createInvoice({
          ...formDataBodySerializer,
          path: { telegramBotId: botID },
          body: {
            ...data,
            image: image
              ? {
                  file:
                    image.url && image.name
                      ? await fetchFile(image.url, image.name)
                      : null,
                  from_url: image.from_url,
                }
              : null,
          },
          throwOnError: true,
        });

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

        return result.data;
      },
    }),
    [i18n.language, id, botID, invoice.id, positionAbsoluteX, positionAbsoluteY],
  );

  const nodeHandlerProps: Pick<
    NodeHandleProps,
    'objectType' | 'objectID' | 'nestedObjectID'
  > = {
    objectType: type,
    objectID: invoice.id,
    nestedObjectID: 0,
  };

  function handleDelete(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await TelegramBotsService.deleteInvoice({
          path: { telegramBotId: botID, id: invoice.id },
        });

        if (error) {
          createMessageToast({
            message: t('messages.delete.error'),
            level: 'error',
          });
          setLoadingConfirmModal(false);
          return;
        }

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetInvoiceListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetInvoiceQueryKey({
            path: { telegramBotId: botID, id: invoice.id },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramInvoiceListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramInvoiceQueryKey({
            path: { telegramBotId: botID, id: invoice.id },
          }),
        });

        reactFlow.setNodes((prevNodes) => prevNodes.filter((node) => node.id !== id));

        hideConfirmModal();
        createMessageToast({
          message: t('messages.delete.success'),
          level: 'success',
        });
      },
      onCancel: null,
    });
  }

  function handleEdit(): void {
    showEditInvoiceOffcanvas(invoice.id);
  }

  return (
    <Node
      title={t('title')}
      onEdit={handleEdit}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
    >
      <Node.Block className='relative'>
        <Node.Title>{invoice.name}</Node.Title>
        <Node.Handle
          {...nodeHandlerProps}
          type='target'
          position={ConnectionHandlePosition.Left}
        />
        <Node.Handle
          {...nodeHandlerProps}
          type='source'
          position={ConnectionHandlePosition.Right}
        />
      </Node.Block>
    </Node>
  );
}

export default InvoiceNode;
