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

import { useDatabaseOperationOffcanvasStore } from './DatabaseOperationOffcanvas/store';
import Node from './Node';
import type { NodeHandleProps } from './Node/components/NodeHandle';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useNodeDuplicate from './Node/hooks/useNodeDuplicate';

import {
  ConnectionHandlePosition,
  type DiagramDatabaseOperation,
  TelegramBotsService,
} from 'api';
import {
  telegramBotsGetDatabaseOperationListQueryKey,
  telegramBotsGetDatabaseOperationOptions,
  telegramBotsGetDatabaseOperationQueryKey,
  telegramBotsGetDiagramDatabaseOperationListQueryKey,
  telegramBotsGetDiagramDatabaseOperationQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import type { NodeType } from '../enums';
import { extendedTelegramBotsGetDiagramDatabaseOperationOptions } from '../queries';

export interface DatabaseOperationNodeProps extends RFNodeProps<
  RFNode<DiagramDatabaseOperation, typeof NodeType.DatabaseOperation>
> {}

function DatabaseOperationNode({
  id,
  type,
  positionAbsoluteX,
  positionAbsoluteY,
  data: operation,
}: DatabaseOperationNodeProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'nodes.databaseOperation' },
  );

  const reactFlow = useReactFlow();

  const botID = useRequireTelegramBotID();

  const showEditDatabaseOperationOffcanvas = useDatabaseOperationOffcanvasStore(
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
        ...telegramBotsGetDatabaseOperationOptions({
          path: { telegramBotId: botID, id: operation.id },
        }),
        staleTime: 1000 * 60 * 5,
      }),
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramDatabaseOperationOptions({
          path: { telegramBotId: botID, id },
        }),
      createBlock: async (data) => {
        const result = await TelegramBotsService.createDatabaseOperation({
          path: { telegramBotId: botID },
          body: data,
          throwOnError: true,
        });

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

        return result.data;
      },
    }),
    [i18n.language, id, botID, operation.id, positionAbsoluteX, positionAbsoluteY],
  );

  const nodeHandlerProps: Pick<
    NodeHandleProps,
    'objectType' | 'objectID' | 'nestedObjectID'
  > = {
    objectType: type,
    objectID: operation.id,
    nestedObjectID: 0,
  };

  function handleDelete(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await TelegramBotsService.deleteDatabaseOperation({
          path: { telegramBotId: botID, id: operation.id },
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
          queryKey: telegramBotsGetDatabaseOperationListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDatabaseOperationQueryKey({
            path: { telegramBotId: botID, id: operation.id },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramDatabaseOperationListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramDatabaseOperationQueryKey({
            path: { telegramBotId: botID, id: operation.id },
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
    showEditDatabaseOperationOffcanvas(operation.id);
  }

  return (
    <Node
      title={t('title')}
      onEdit={handleEdit}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
    >
      <Node.Block className='relative'>
        <Node.Title>{operation.name}</Node.Title>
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

export default DatabaseOperationNode;
