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

import Node from './Node';
import type { NodeHandleProps } from './Node/components/NodeHandle';
import { useTriggerOffcanvasStore } from './TriggerOffcanvas/store';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useNodeDuplicate from './Node/hooks/useNodeDuplicate';

import {
  ConnectionHandlePosition,
  type DiagramTrigger,
  TelegramBotsService,
} from 'api';
import {
  telegramBotsGetDiagramTriggerListQueryKey,
  telegramBotsGetDiagramTriggerQueryKey,
  telegramBotsGetTriggerListQueryKey,
  telegramBotsGetTriggerOptions,
  telegramBotsGetTriggerQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import type { NodeType } from '../enums';
import { extendedTelegramBotsGetDiagramTriggerOptions } from '../queries';

export interface TriggerNodeProps extends RFNodeProps<
  RFNode<DiagramTrigger, typeof NodeType.Trigger>
> {}

function TriggerNode({
  id,
  type,
  positionAbsoluteX,
  positionAbsoluteY,
  data: trigger,
}: TriggerNodeProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'nodes.trigger' },
  );

  const reactFlow = useReactFlow();

  const botID = useRequireTelegramBotID();

  const showEditTriggerOffcanvas = useTriggerOffcanvasStore(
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
        ...telegramBotsGetTriggerOptions({
          path: { telegramBotId: botID, id: trigger.id },
        }),
        staleTime: 1000 * 60 * 5,
      }),
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramTriggerOptions({
          path: { telegramBotId: botID, id },
        }),
      createBlock: async (data) => {
        const result = await TelegramBotsService.createTrigger({
          path: { telegramBotId: botID },
          body: data,
          throwOnError: true,
        });

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetTriggerListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramTriggerListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        return result.data;
      },
    }),
    [i18n.language, id, botID, trigger.id, positionAbsoluteX, positionAbsoluteY],
  );

  const nodeHandlerProps: Pick<
    NodeHandleProps,
    'objectType' | 'objectID' | 'nestedObjectID'
  > = {
    objectType: type,
    objectID: trigger.id,
    nestedObjectID: 0,
  };

  function handleEdit(): void {
    showEditTriggerOffcanvas(trigger.id);
  }

  function handleDelete(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await TelegramBotsService.deleteTrigger({
          path: { telegramBotId: botID, id: trigger.id },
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
          queryKey: telegramBotsGetTriggerListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetTriggerQueryKey({
            path: { telegramBotId: botID, id: trigger.id },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramTriggerListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramTriggerQueryKey({
            path: { telegramBotId: botID, id: trigger.id },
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

  return (
    <Node
      title={t('title')}
      onEdit={handleEdit}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
    >
      <Node.Block className='relative'>
        <Node.Title>{trigger.name}</Node.Title>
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

export default TriggerNode;
