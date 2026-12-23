import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { queryOptions, useQuery } from '@tanstack/react-query';
import {
  type Node as RFNode,
  type NodeProps as RFNodeProps,
  useReactFlow,
} from '@xyflow/react';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import { useConfirmModalStore } from 'components/shared/ConfirmModal/store';
import Table from 'components/ui/Table';
import { createMessageToast } from 'components/ui/ToastContainer';

import { useBackgroundTaskOffcanvasStore } from './BackgroundTaskOffcanvas/store';
import Node from './Node';
import type { NodeHandleProps } from './Node/components/NodeHandle';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useNodeDuplicate from './Node/hooks/useNodeDuplicate';

import {
  type BackgroundTaskStatus,
  ConnectionHandlePosition,
  type DiagramBackgroundTask,
  TelegramBotsService,
} from 'api';
import {
  telegramBotsGetBackgroundTaskListQueryKey,
  telegramBotsGetBackgroundTaskOptions,
  telegramBotsGetBackgroundTaskQueryKey,
  telegramBotsGetDiagramBackgroundTaskListQueryKey,
  telegramBotsGetDiagramBackgroundTaskQueryKey,
  telegramBotsGetTelegramBotOptions,
} from 'api/client/@tanstack/react-query.gen';

import type { NodeType } from '../enums';
import { extendedTelegramBotsGetDiagramBackgroundTaskOptions } from '../queries';

export interface BackgroundTaskNodeProps extends RFNodeProps<
  RFNode<DiagramBackgroundTask, typeof NodeType.BackgroundTask>
> {}

function BackgroundTaskNode({
  id,
  type,
  positionAbsoluteX,
  positionAbsoluteY,
  data: task,
}: BackgroundTaskNodeProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'nodes.backgroundTask' },
  );

  const reactFlow = useReactFlow();

  const botID = useRequireTelegramBotID();

  const { data: botIsEnabled } = useQuery({
    ...telegramBotsGetTelegramBotOptions({ path: { id: botID } }),
    select: (data) => data.is_enabled,
  });

  const showEditBackgroundTaskOffcanvas = useBackgroundTaskOffcanvasStore(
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
        ...telegramBotsGetBackgroundTaskOptions({
          path: { telegramBotId: botID, id: task.id },
        }),
        staleTime: 1000 * 60 * 5,
      }),
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramBackgroundTaskOptions({
          path: { telegramBotId: botID, id },
        }),
      createBlock: async (data) => {
        const result = await TelegramBotsService.createBackgroundTask({
          path: { telegramBotId: botID },
          body: data,
          throwOnError: true,
        });

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetBackgroundTaskListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramBackgroundTaskListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        return result.data;
      },
    }),
    [i18n.language, id, botID, task.id, positionAbsoluteX, positionAbsoluteY],
  );

  const nodeHandlerProps: Pick<
    NodeHandleProps,
    'objectType' | 'objectID' | 'nestedObjectID'
  > = {
    objectType: type,
    objectID: task.id,
    nestedObjectID: 0,
  };

  function handleDelete(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await TelegramBotsService.deleteBackgroundTask({
          path: { telegramBotId: botID, id: task.id },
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
          queryKey: telegramBotsGetBackgroundTaskListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetBackgroundTaskQueryKey({
            path: { telegramBotId: botID, id: task.id },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramBackgroundTaskListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramBackgroundTaskQueryKey({
            path: { telegramBotId: botID, id: task.id },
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
    showEditBackgroundTaskOffcanvas(task.id);
  }

  return (
    <Node
      title={t('title')}
      onEdit={handleEdit}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
    >
      <Node.Block className='relative'>
        <Node.Title>{task.name}</Node.Title>
        <Node.Handle
          {...nodeHandlerProps}
          type='source'
          position={ConnectionHandlePosition.Left}
        />
        <Node.Handle
          {...nodeHandlerProps}
          type='source'
          position={ConnectionHandlePosition.Right}
        />
      </Node.Block>
      <Node.Block>
        <div className='-m-0.5 w-full'>
          <Table size='xs'>
            <Table.Body>
              <Table.Row>
                <Table.Head scope='row'>{t('table.status.header')}:</Table.Head>
                <Table.Cell>
                  {botIsEnabled
                    ? t(`table.status.${task.status as BackgroundTaskStatus}`)
                    : t('table.status.inactive')}
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Head scope='row'>{t('table.interval.header')}:</Table.Head>
                <Table.Cell>
                  {t('table.interval.value', { value: task.interval })}
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>
      </Node.Block>
    </Node>
  );
}

export default BackgroundTaskNode;
