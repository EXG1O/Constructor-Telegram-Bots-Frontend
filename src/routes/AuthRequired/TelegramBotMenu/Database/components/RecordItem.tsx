import React, { type ReactElement, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Trash2, X } from 'lucide-react';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import CodeInputFeedback from 'components/shared/CodeInputFeedback';
import { useConfirmModalStore } from 'components/shared/ConfirmModal/store';
import type { Editor } from 'components/ui/CodeInput/types';
import IconButton from 'components/ui/IconButton';
import List from 'components/ui/List';
import type { ListItemProps } from 'components/ui/List/components/ListItem';
import Spinner from 'components/ui/Spinner';
import { createMessageToast } from 'components/ui/ToastContainer';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import type { DatabaseRecord } from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetDatabaseRecordListQueryKey,
  telegramBotsGetDatabaseRecordQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import cn from 'utils/cn';
import safeParseJSON from 'utils/safeParseJSON';

export interface RecordItemProps extends Omit<ListItemProps, 'children'> {
  record: DatabaseRecord;
}

function RecordItem({ record, className, ...props }: RecordItemProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuDatabase}`, any>(
    'telegram-bot-menu-database',
    { keyPrefix: 'list.item' },
  );

  const botID = useRequireTelegramBotID();

  const defaultValue = useMemo<string>(
    () => JSON.stringify(record.data, null, 2),
    [record.data],
  );

  const [value, setValue] = useState<string>(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const editorRef = useRef<Editor | null>(null);

  const showConfirmModal = useConfirmModalStore((state) => state.showModal);
  const hideConfirmModal = useConfirmModalStore((state) => state.hideModal);
  const setLoadingConfirmModal = useConfirmModalStore((state) => state.setLoading);

  function handleMount(editor: Editor): void {
    editorRef.current = editor;
  }

  function handleChange(_editor: Editor, nextValue: string): void {
    if (value === defaultValue || nextValue === defaultValue) {
      editorRef.current?.updateLayout(true);
    }

    setValue(nextValue);

    if (nextValue === defaultValue) {
      setError(null);
    }
  }

  async function handleConfirmClick(): Promise<void> {
    setLoading(true);

    const { error } = await TelegramBotsService.partialUpdateDatabaseRecord({
      path: { telegramBotId: botID, id: record.id },
      body: { data: safeParseJSON(value) },
    });

    if (!error) {
      await queryClient.invalidateQueries({
        queryKey: telegramBotsGetDatabaseRecordListQueryKey({
          path: { telegramBotId: botID },
        }),
      });
      queryClient.invalidateQueries({
        queryKey: telegramBotsGetDatabaseRecordQueryKey({
          path: { telegramBotId: botID, id: record.id },
        }),
        refetchType: 'none',
      });
      setError(null);
      createMessageToast({
        message: t('messages.partialUpdateRecord.success'),
        level: 'success',
      });
    } else {
      setError(error.errors.find((item) => item.attr === 'data')?.detail ?? null);
      createMessageToast({
        message: t('messages.partialUpdateRecord.error'),
        level: 'error',
      });
    }

    setLoading(false);
  }

  function handleCancelClick(): void {
    editorRef.current?.setValue(defaultValue);
  }

  function handleDeleteClick(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await TelegramBotsService.deleteDatabaseRecord({
          path: { telegramBotId: botID, id: record.id },
        });

        if (error) {
          createMessageToast({
            message: t('deleteModal.messages.error'),
            level: 'error',
          });
          setLoadingConfirmModal(false);
          return;
        }

        await queryClient.invalidateQueries({
          queryKey: telegramBotsGetDatabaseRecordListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDatabaseRecordQueryKey({
            path: { telegramBotId: botID, id: record.id },
          }),
          refetchType: 'none',
        });

        hideConfirmModal();
        createMessageToast({
          message: t('deleteModal.messages.success'),
          level: 'success',
        });
      },
      onCancel: null,
    });
  }

  return !loading ? (
    <List.Item {...props} className={cn('flex', 'items-center', 'gap-2', className)}>
      <CodeInputFeedback
        size='sm'
        value={value}
        language='json'
        error={error}
        onMount={handleMount}
        onChange={handleChange}
      />
      <div className='inline-flex gap-2'>
        {value !== defaultValue && (
          <div className='inline-flex gap-1'>
            <IconButton size='sm' className='text-success' onClick={handleConfirmClick}>
              <Check />
            </IconButton>
            <IconButton size='sm' className='text-danger' onClick={handleCancelClick}>
              <X />
            </IconButton>
          </div>
        )}
        <IconButton size='sm' className='text-danger' onClick={handleDeleteClick}>
          <Trash2 />
        </IconButton>
      </div>
    </List.Item>
  ) : (
    <List.Item className='flex justify-center'>
      <Spinner size='sm' />
    </List.Item>
  );
}

export default RecordItem;
