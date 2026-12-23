import React, { type HTMLAttributes, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { queryClient } from 'tanstack-query';

import { RouteID } from 'routes';

import { useConfirmModalStore } from 'components/shared/ConfirmModal/store';
import Button from 'components/ui/Button';
import { createMessageToast } from 'components/ui/ToastContainer';

import type { RequestResult } from 'api';
import { UsersService } from 'api';

import cn from 'utils/cn';
import reverse from 'utils/reverse';

export interface ActionButtonGroupProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {}

function ActionButtonGroup({
  className,
  ...props
}: ActionButtonGroupProps): ReactElement {
  const { t } = useTranslation<`${RouteID.Profile}`, any>('profile', {
    keyPrefix: 'actionButtonGroup',
  });

  const navigate = useNavigate();

  const showBaseConfirmModal = useConfirmModalStore((state) => state.showModal);
  const hideConfirmModal = useConfirmModalStore((state) => state.hideModal);
  const setLoadingConfirmModal = useConfirmModalStore((state) => state.setLoading);

  function showConfirmModal({
    title,
    text,
    api,
    successMessage,
    errorMessage,
  }: {
    title: string;
    text: string;
    api: () => RequestResult<any, any, false>;
    successMessage: string;
    errorMessage: string;
  }): void {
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

        queryClient.removeQueries();

        hideConfirmModal();
        createMessageToast({ message: successMessage, level: 'success' });
        navigate(reverse(RouteID.Home));
      },
      onCancel: null,
    });
  }

  function handleLogoutAllClick(): void {
    showConfirmModal({
      title: t('logoutAllModal.title'),
      text: t('logoutAllModal.text'),
      api: () => UsersService.postUserLogoutAll(),
      successMessage: t('logoutAllModal.messages.success'),
      errorMessage: t('logoutAllModal.messages.error'),
    });
  }

  function handleDeleteClick(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      api: () => UsersService.deleteUser(),
      successMessage: t('deleteModal.messages.success'),
      errorMessage: t('deleteModal.messages.error'),
    });
  }

  return (
    <div {...props} className={cn('flex', 'flex-col', 'gap-1', className)}>
      <Button
        size='sm'
        variant='dark'
        className='w-full'
        onClick={handleLogoutAllClick}
      >
        {t('logoutAllButton')}
      </Button>
      <Button size='sm' variant='danger' className='w-full' onClick={handleDeleteClick}>
        {t('deleteButton')}
      </Button>
    </div>
  );
}

export default ActionButtonGroup;
