import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Check, Shield, ShieldBan, Trash2, UserCheck, UserX, X } from 'lucide-react';
import { queryClient } from 'tanstack-query';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import type { RouteID } from 'routes';

import { useConfirmModalStore } from 'components/shared/ConfirmModal/store';
import IconButton from 'components/ui/IconButton';
import Table from 'components/ui/Table';
import type { TableRowProps } from 'components/ui/Table/components/TableRow';
import { createMessageToast } from 'components/ui/ToastContainer';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import type { Chat, RequestResult } from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetChatListQueryKey,
  telegramBotsGetChatQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import cn from 'utils/cn';

interface ChatTableRowProps extends Omit<TableRowProps, 'children'> {
  chat: Chat;
}

function ChatTableRow({ chat, className, ...props }: ChatTableRowProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuUsers}`, any>(
    'telegram-bot-menu-users',
    { keyPrefix: 'chatsBlock.table.body' },
  );

  const botID = useRequireTelegramBotID();

  const showBaseConfirmModal = useConfirmModalStore((state) => state.showModal);
  const hideConfirmModal = useConfirmModalStore((state) => state.hideModal);
  const setLoadingConfirmModal = useConfirmModalStore((state) => state.setLoading);

  const { data: botIsPrivate } = useSuspenseQuery({
    ...extendedTelegramBotsGetTelegramBotOptions({ path: { id: botID } }),
    select: (data) => data.is_private,
  });

  function showConfirmModal(
    title: string,
    text: string,
    api: () => RequestResult<any, any, false>,
    successMessage: string,
    errorMessage: string,
  ): void {
    showBaseConfirmModal({
      title,
      text,
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await api();

        if (error) {
          createMessageToast({
            message: errorMessage,
            level: 'error',
          });
          setLoadingConfirmModal(false);
          return;
        }

        await queryClient.invalidateQueries({
          queryKey: telegramBotsGetChatListQueryKey({ path: { telegramBotId: botID } }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetChatQueryKey({
            path: { telegramBotId: botID, id: chat.id },
          }),
          refetchType: 'none',
        });

        createMessageToast({ message: successMessage, level: 'success' });
        hideConfirmModal();
      },
      onCancel: null,
    });
  }

  function handleAllowClick(): void {
    showConfirmModal(
      t('allowModal.title'),
      t('allowModal.text'),
      () =>
        TelegramBotsService.partialUpdateChat({
          path: { telegramBotId: botID, id: chat.id },
          body: { is_allowed: true },
        }),
      t('messages.allowChat.success'),
      t('messages.allowChat.error'),
    );
  }

  function handleDisallowClick(): void {
    showConfirmModal(
      t('disallowModal.title'),
      t('disallowModal.text'),
      () =>
        TelegramBotsService.partialUpdateChat({
          path: { telegramBotId: botID, id: chat.id },
          body: { is_allowed: false },
        }),
      t('messages.disallowChat.success'),
      t('messages.disallowChat.error'),
    );
  }

  function handleBlockClick(): void {
    showConfirmModal(
      t('blockModal.title'),
      t('blockModal.text'),
      () =>
        TelegramBotsService.partialUpdateChat({
          path: { telegramBotId: botID, id: chat.id },
          body: { is_blocked: true },
        }),
      t('messages.blockChat.success'),
      t('messages.blockChat.error'),
    );
  }

  function handleUnblockClick(): void {
    showConfirmModal(
      t('unblockModal.title'),
      t('unblockModal.text'),
      () =>
        TelegramBotsService.partialUpdateChat({
          path: { telegramBotId: botID, id: chat.id },
          body: { is_blocked: false },
        }),
      t('messages.unblockChat.success'),
      t('messages.unblockChat.error'),
    );
  }

  function handleDeleteClick(): void {
    showConfirmModal(
      t('deleteModal.title'),
      t('deleteModal.text'),
      () =>
        TelegramBotsService.deleteChat({
          path: { telegramBotId: botID, id: chat.id },
        }),
      t('messages.deleteChat.success'),
      t('messages.deleteChat.error'),
    );
  }

  return (
    <Table.Row {...props} className={cn('text-center', 'text-nowrap', className)}>
      <Table.Cell className='text-primary-emphasis'>{chat.telegram_id}</Table.Cell>
      <Table.Cell>{chat.title || '-'}</Table.Cell>
      <Table.Cell>{chat.username || '-'}</Table.Cell>
      <Table.Cell>{chat.first_name || '-'}</Table.Cell>
      <Table.Cell>{chat.last_name || '-'}</Table.Cell>
      <Table.Cell>
        <div className='flex w-full justify-center [&_svg]:size-4.5'>
          {chat.is_forum ? (
            <Check className='text-success' />
          ) : (
            <X className='text-danger' />
          )}
        </div>
      </Table.Cell>
      <Table.Cell>
        <div className='flex w-full justify-center [&_svg]:size-4.5'>
          {chat.is_direct_messages ? (
            <Check className='text-success' />
          ) : (
            <X className='text-danger' />
          )}
        </div>
      </Table.Cell>
      <Table.Cell className='w-px'>
        <div className='flex w-full gap-1'>
          {botIsPrivate &&
            (chat.is_allowed ? (
              <IconButton
                size='sm'
                className='text-success'
                onClick={handleDisallowClick}
              >
                <UserCheck />
              </IconButton>
            ) : (
              <IconButton size='sm' className='text-danger' onClick={handleAllowClick}>
                <UserX />
              </IconButton>
            ))}
          {chat.is_blocked ? (
            <IconButton size='sm' className='text-danger' onClick={handleUnblockClick}>
              <ShieldBan />
            </IconButton>
          ) : (
            <IconButton size='sm' className='text-success' onClick={handleBlockClick}>
              <Shield />
            </IconButton>
          )}
          <IconButton size='sm' className='text-danger' onClick={handleDeleteClick}>
            <Trash2 />
          </IconButton>
        </div>
      </Table.Cell>
    </Table.Row>
  );
}

export default ChatTableRow;
