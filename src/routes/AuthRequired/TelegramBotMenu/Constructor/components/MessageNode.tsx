import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { queryOptions } from '@tanstack/react-query';
import {
  type Node as RFNode,
  type NodeProps as RFNodeProps,
  useReactFlow,
} from '@xyflow/react';
import { Link } from 'lucide-react';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import { useConfirmModalStore } from 'components/shared/ConfirmModal/store';
import { telegramRichInputEditorInnerContentVariants } from 'components/shared/TelegramRichInputLayout';
import { richInputEditorInnerContentVariants } from 'components/ui/RichInput/components/RichInputEditor';
import { createMessageToast } from 'components/ui/ToastContainer';

import { useMessageOffcanvasStore } from './MessageOffcanvas/store';
import Node from './Node';
import type { NodeHandleProps } from './Node/components/NodeHandle';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useNodeDuplicate from './Node/hooks/useNodeDuplicate';

import {
  ConnectionHandlePosition,
  type DiagramMessage,
  type MessageDocument,
  type MessageDocumentRequestWritable,
  type MessageImage,
  type MessageImageRequestWritable,
  MessageKeyboardType,
  type MessageKeyboardTypeEnum,
  TelegramBotsService,
} from 'api';
import {
  telegramBotsGetDiagramMessageListQueryKey,
  telegramBotsGetDiagramMessageQueryKey,
  telegramBotsGetMessageListQueryKey,
  telegramBotsGetMessageOptions,
  telegramBotsGetMessageQueryKey,
} from 'api/client/@tanstack/react-query.gen';
import fetchFile from 'api/utils/fetchFile';
import formDataBodySerializer from 'api/utils/formDataBodySerializer';

import cn from 'utils/cn';

import type { NodeType } from '../enums';
import { extendedTelegramBotsGetDiagramMessageOptions } from '../queries';
import { messageKeyboardButtonStyleVariants } from '../styles/messageKeyboardButtonStyle';

export interface MessageNodeProps extends RFNodeProps<
  RFNode<DiagramMessage, typeof NodeType.Message>
> {}

function MessageNode({
  id,
  type,
  positionAbsoluteX,
  positionAbsoluteY,
  data: message,
}: MessageNodeProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'nodes.message' },
  );

  const reactFlow = useReactFlow();

  const botID = useRequireTelegramBotID();

  const showEditMessageOffcanvas = useMessageOffcanvasStore(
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
        ...telegramBotsGetMessageOptions({
          path: { telegramBotId: botID, id: message.id },
        }),
        staleTime: 1000 * 60 * 5,
      }),
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramMessageOptions({
          path: { telegramBotId: botID, id },
        }),
      createBlock: async ({ images, documents, keyboard, ...data }) => {
        const processMedia = (media: (MessageImage | MessageDocument)[]) =>
          Promise.all(
            media.map<
              Promise<MessageImageRequestWritable | MessageDocumentRequestWritable>
            >(async ({ name, url, from_url, position }) => ({
              file: url && name ? await fetchFile(url, name) : null,
              from_url,
              position,
            })),
          );

        const [processedImages, processedDocuments] = await Promise.all([
          processMedia(images ?? []),
          processMedia(documents ?? []),
        ]);

        const result = await TelegramBotsService.createMessage({
          ...formDataBodySerializer,
          path: { telegramBotId: botID },
          body: {
            ...data,
            images: processedImages,
            documents: processedDocuments,
            keyboard: keyboard && {
              ...keyboard,
              // Request enum is a separate generated type with the same values; cast is required
              type: keyboard.type as unknown as MessageKeyboardTypeEnum,
            },
          },
          throwOnError: true,
        });

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetMessageListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramMessageListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        return result.data;
      },
    }),
    [i18n.language, id, botID, message.id, positionAbsoluteX, positionAbsoluteY],
  );

  const nodeHandlerProps: Pick<NodeHandleProps, 'objectType' | 'objectID'> = {
    objectType: type,
    objectID: message.id,
  };

  function handleEdit(): void {
    showEditMessageOffcanvas(message.id);
  }

  function handleDelete(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await TelegramBotsService.deleteMessage({
          path: { telegramBotId: botID, id: message.id },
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
          queryKey: telegramBotsGetMessageListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetMessageQueryKey({
            path: { telegramBotId: botID, id: message.id },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramMessageListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramMessageQueryKey({
            path: { telegramBotId: botID, id: message.id },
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
        <Node.Title>{message.name}</Node.Title>
        <Node.Handle
          {...nodeHandlerProps}
          type='target'
          nestedObjectID={0}
          position={ConnectionHandlePosition.Left}
        />
        <Node.Handle
          {...nodeHandlerProps}
          type='source'
          nestedObjectID={0}
          position={ConnectionHandlePosition.Right}
        />
      </Node.Block>
      {message.text && (
        <Node.Block
          className={cn(
            richInputEditorInnerContentVariants({ size: 'sm' }),
            telegramRichInputEditorInnerContentVariants({ size: 'sm' }),
          )}
          dangerouslySetInnerHTML={{
            __html: message.text.replace(/<(\w+)[^>]*>\s*<\/\1>/g, '<$1><br></$1>'),
          }}
        />
      )}
      {message.keyboard && message.keyboard.type !== MessageKeyboardType.Removal && (
        <div className='flex flex-col gap-1'>
          {message.keyboard.buttons
            .sort((a, b) => (a.row !== b.row ? a.row - b.row : a.position - b.position))
            .map((button) =>
              button.url ? (
                <Node.Block
                  key={button.id}
                  variant={null}
                  className={cn(
                    'flex',
                    'flex-wrap',
                    'items-center',
                    'justify-center',
                    'gap-1',
                    'wrap-anywhere',
                    messageKeyboardButtonStyleVariants({ style: button.style }),
                  )}
                >
                  {button.text}
                  <Link className='size-3' />
                </Node.Block>
              ) : (
                <Node.Block
                  key={button.id}
                  variant={null}
                  className={cn(
                    'relative',
                    'text-center',
                    messageKeyboardButtonStyleVariants({ style: button.style }),
                  )}
                >
                  {button.text}
                  <Node.Handle
                    {...nodeHandlerProps}
                    type='source'
                    nestedObjectID={button.id}
                    position={ConnectionHandlePosition.Left}
                  />
                  <Node.Handle
                    {...nodeHandlerProps}
                    type='source'
                    nestedObjectID={button.id}
                    position={ConnectionHandlePosition.Right}
                  />
                </Node.Block>
              ),
            )}
        </div>
      )}
    </Node>
  );
}

export default MessageNode;
