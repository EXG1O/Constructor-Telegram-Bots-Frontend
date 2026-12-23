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

import { useActionOffcanvasStore } from './ActionOffcanvas/store';
import Node from './Node';
import type { NodeHandleProps } from './Node/components/NodeHandle';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useNodeDuplicate from './Node/hooks/useNodeDuplicate';

import {
  type Action,
  ConnectionHandlePosition,
  type DiagramAction,
  TelegramBotsService,
} from 'api';
import {
  telegramBotsGetActionListQueryKey,
  telegramBotsGetActionOptions,
  telegramBotsGetActionQueryKey,
  telegramBotsGetDiagramActionListQueryKey,
  telegramBotsGetDiagramActionQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import type { NodeType } from '../enums';
import { extendedTelegramBotsGetDiagramActionOptions } from '../queries';

export interface ActionNodeProps extends RFNodeProps<
  RFNode<DiagramAction, typeof NodeType.Action>
> {}

function ActionNode({
  id,
  type,
  positionAbsoluteX,
  positionAbsoluteY,
  data: action,
}: ActionNodeProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'nodes.action' },
  );

  const reactFlow = useReactFlow();

  const botID = useRequireTelegramBotID();

  const showEditActionOffcanvas = useActionOffcanvasStore(
    (state) => state.showOffcanvas,
  );

  const showConfirmModal = useConfirmModalStore((state) => state.showModal);
  const hideConfirmModal = useConfirmModalStore((state) => state.hideModal);
  const setLoadingConfirmModal = useConfirmModalStore((state) => state.setLoading);

  const handleDuplicate = useNodeDuplicate<Action, DiagramAction>(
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
        ...telegramBotsGetActionOptions({
          path: { telegramBotId: botID, id: action.id },
        }),
        staleTime: 1000 * 60 * 5,
      }),
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramActionOptions({
          path: { telegramBotId: botID, id },
        }),
      createBlock: async (data) => {
        const result = await TelegramBotsService.createAction({
          path: { telegramBotId: botID },
          body: data,
          throwOnError: true,
        });

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetActionListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramActionListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        return result.data;
      },
    }),
    [i18n.language, id, botID, action.id, positionAbsoluteX, positionAbsoluteY],
  );

  const nodeHandlerProps: Pick<
    NodeHandleProps,
    'objectType' | 'objectID' | 'nestedObjectID'
  > = {
    objectType: type,
    objectID: action.id,
    nestedObjectID: 0,
  };

  function handleDelete(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await TelegramBotsService.deleteAction({
          path: { telegramBotId: botID, id: action.id },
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
          queryKey: telegramBotsGetActionListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetActionQueryKey({
            path: { telegramBotId: botID, id: action.id },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramActionListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramActionQueryKey({
            path: { telegramBotId: botID, id: action.id },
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
    showEditActionOffcanvas(action.id);
  }

  return (
    <Node
      title={t('title')}
      onEdit={handleEdit}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
    >
      <Node.Block className='relative'>
        <Node.Title>{action.name}</Node.Title>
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

export default ActionNode;
