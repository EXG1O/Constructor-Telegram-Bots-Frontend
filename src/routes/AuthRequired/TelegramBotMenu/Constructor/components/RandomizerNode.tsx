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
import { useRandomizerOffcanvasStore } from './RandomizerOffcanvas/store';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useNodeDuplicate from './Node/hooks/useNodeDuplicate';

import {
  ConnectionHandlePosition,
  type DiagramRandomizer,
  TelegramBotsService,
} from 'api';
import {
  telegramBotsGetDiagramRandomizerListQueryKey,
  telegramBotsGetDiagramRandomizerQueryKey,
  telegramBotsGetRandomizerListQueryKey,
  telegramBotsGetRandomizerOptions,
  telegramBotsGetRandomizerQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import type { NodeType } from '../enums';
import { extendedTelegramBotsGetDiagramRandomizerOptions } from '../queries';

export interface RandomizerNodeProps extends RFNodeProps<
  RFNode<DiagramRandomizer, typeof NodeType.Randomizer>
> {}

function RandomizerNode({
  id,
  type,
  positionAbsoluteX,
  positionAbsoluteY,
  data: randomizer,
}: RandomizerNodeProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'nodes.randomizer' },
  );

  const reactFlow = useReactFlow();

  const botID = useRequireTelegramBotID();

  const showEditRandomizerOffcanvas = useRandomizerOffcanvasStore(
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
        ...telegramBotsGetRandomizerOptions({
          path: { telegramBotId: botID, id: randomizer.id },
        }),
        staleTime: 1000 * 60 * 5,
      }),
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramRandomizerOptions({
          path: { telegramBotId: botID, id },
        }),
      createBlock: async (data) => {
        const result = await TelegramBotsService.createRandomizer({
          path: { telegramBotId: botID },
          body: data,
          throwOnError: true,
        });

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

        return result.data;
      },
    }),
    [i18n.language, id, botID, randomizer.id, positionAbsoluteX, positionAbsoluteY],
  );

  const nodeHandlerProps: Pick<
    NodeHandleProps,
    'objectType' | 'objectID' | 'nestedObjectID'
  > = {
    objectType: type,
    objectID: randomizer.id,
    nestedObjectID: 0,
  };

  function handleDelete(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await TelegramBotsService.deleteRandomizer({
          path: { telegramBotId: botID, id: randomizer.id },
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
          queryKey: telegramBotsGetRandomizerListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetRandomizerQueryKey({
            path: { telegramBotId: botID, id: randomizer.id },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramRandomizerListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramRandomizerQueryKey({
            path: { telegramBotId: botID, id: randomizer.id },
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
    showEditRandomizerOffcanvas(randomizer.id);
  }

  return (
    <Node
      title={t('title')}
      onEdit={handleEdit}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
    >
      <Node.Block className='relative'>
        <Node.Title>{randomizer.name}</Node.Title>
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

export default RandomizerNode;
