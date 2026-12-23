import React, { type HTMLAttributes, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SquarePen, Trash2 } from 'lucide-react';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import { useConfirmModalStore } from 'components/shared/ConfirmModal/store';
import Clipboard from 'components/ui/Clipboard';
import IconButton from 'components/ui/IconButton';
import Table from 'components/ui/Table';
import { createMessageToast } from 'components/ui/ToastContainer';

import { useVariableModalStore } from '../../VariableModal/store';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import type { Variable } from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetVariableListQueryKey,
  telegramBotsGetVariableQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import cn from 'utils/cn';

export interface TableRowProps extends Omit<
  HTMLAttributes<HTMLTableRowElement>,
  'children'
> {
  variable: Variable;
}

function TableRow({ variable, className, ...props }: TableRowProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuVariables}`, any>(
    'telegram-bot-menu-variables',
    { keyPrefix: 'userVariablesBlock.table.row' },
  );

  const botID = useRequireTelegramBotID();

  const showConfirmModal = useConfirmModalStore((state) => state.showModal);
  const hideConfirmModal = useConfirmModalStore((state) => state.hideModal);
  const setLoadingConfirmModal = useConfirmModalStore((state) => state.setLoading);

  const showVariableModal = useVariableModalStore((state) => state.showModal);

  function handleEditClick(): void {
    showVariableModal(variable.id);
  }

  function handleDeleteClick(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await TelegramBotsService.deleteVariable({
          path: { telegramBotId: botID, id: variable.id },
        });

        if (error) {
          createMessageToast({
            message: t('messages.deleteVariable.error'),
            level: 'error',
          });
          setLoadingConfirmModal(false);
          return;
        }

        await queryClient.invalidateQueries({
          queryKey: telegramBotsGetVariableListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetVariableQueryKey({
            path: { telegramBotId: botID, id: variable.id },
          }),
          refetchType: 'none',
        });

        hideConfirmModal();
        createMessageToast({
          message: t('messages.deleteVariable.success'),
          level: 'success',
        });
      },
      onCancel: null,
    });
  }

  return (
    <Table.Row {...props} className={cn('text-nowrap', className)}>
      <Table.Cell className='w-1/2'>
        <div className='flex items-center gap-1'>
          <Clipboard.Button
            size='sm'
            value={`{{ ${['USER', variable.name].join('.')} }}`}
          />
          <span className='text-info-emphasis'>{variable.name}</span>
        </div>
      </Table.Cell>
      <Table.Cell>{variable.description}</Table.Cell>
      <Table.Cell className='w-px'>
        <div className='flex items-center gap-1'>
          <IconButton size='sm' onClick={handleEditClick}>
            <SquarePen />
          </IconButton>
          <IconButton size='sm' className='text-danger' onClick={handleDeleteClick}>
            <Trash2 />
          </IconButton>
        </div>
      </Table.Cell>
    </Table.Row>
  );
}

export default TableRow;
