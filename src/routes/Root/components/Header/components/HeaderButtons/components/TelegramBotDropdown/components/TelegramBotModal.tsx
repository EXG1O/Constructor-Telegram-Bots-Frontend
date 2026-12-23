import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useSuspenseQuery } from '@tanstack/react-query';
import { queryClient } from 'tanstack-query';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import { RouteID } from 'routes';

import { useConfirmModalStore } from 'components/shared/ConfirmModal/store';
import TelegramBotContent from 'components/shared/TelegramBotContent';
import Button from 'components/ui/Button';
import Modal, { type ModalProps } from 'components/ui/Modal';
import Spinner from 'components/ui/Spinner';
import { createMessageToast } from 'components/ui/ToastContainer';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import { TelegramBotsService } from 'api';
import {
  telegramBotsGetTelegramBotListQueryKey,
  telegramBotsGetTelegramBotQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import reverse from 'utils/reverse';

enum Action {
  Start = 'start',
  Restart = 'restart',
  Stop = 'stop',
}

export interface TelegramBotModalProps extends Omit<ModalProps, 'children'> {}

const ACTION_MAP = {
  start: TelegramBotsService.postTelegramBotStart,
  restart: TelegramBotsService.postTelegramBotRestart,
  stop: TelegramBotsService.postTelegramBotStop,
} satisfies Record<Action, any>;

function TelegramBotModal({ onHide, ...props }: TelegramBotModalProps): ReactElement {
  const { t } = useTranslation<`${RouteID.Root}`, any>('root', {
    keyPrefix: 'header.telegramBotDropdown.telegramBotModal',
  });

  const navigate = useNavigate();

  const botID = useRequireTelegramBotID();

  const { data: bot } = useSuspenseQuery(
    extendedTelegramBotsGetTelegramBotOptions({ path: { id: botID } }),
  );

  const showConfirmModal = useConfirmModalStore((state) => state.showModal);
  const hideConfirmModal = useConfirmModalStore((state) => state.hideModal);
  const setLoadingConfirmModal = useConfirmModalStore((state) => state.setLoading);

  async function handleActionClick(action: Action): Promise<void> {
    const { error } = await ACTION_MAP[action]({ path: { id: botID } });

    if (error) {
      createMessageToast({
        message: t(`messages.${action}TelegramBot.error`),
        level: 'error',
      });
      return;
    }

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: telegramBotsGetTelegramBotListQueryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: telegramBotsGetTelegramBotQueryKey({ path: { id: botID } }),
      }),
    ]);

    createMessageToast({
      message: t(`messages.${action}TelegramBot.success`),
      level: 'info',
    });
  }

  function handleDeleteClick(): void {
    showConfirmModal({
      title: t('deleteModal.title'),
      text: t('deleteModal.text'),
      onConfirm: async () => {
        setLoadingConfirmModal(true);

        const { error } = await TelegramBotsService.deleteTelegramBot({
          path: { id: botID },
        });

        if (error) {
          createMessageToast({
            message: t('messages.deleteTelegramBot.error'),
            level: 'error',
          });
          setLoadingConfirmModal(false);
          return;
        }

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetTelegramBotListQueryKey(),
        });
        queryClient.removeQueries({
          queryKey: telegramBotsGetTelegramBotQueryKey({ path: { id: botID } }),
        });

        hideConfirmModal();
        onHide?.();
        createMessageToast({
          message: t('messages.deleteTelegramBot.success'),
          level: 'success',
        });
        navigate(reverse(RouteID.TelegramBots));
      },
      onCancel: null,
    });
  }

  return (
    <Modal {...props} onHide={onHide}>
      <Modal.Content>
        <Modal.Header closeButton>
          <Modal.Title>
            <a href={`https://t.me/${bot.username}`} rel='noreferrer' target='_blank'>
              {bot.username}
            </a>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body asChild>
          <TelegramBotContent initialBot={bot} />
        </Modal.Body>
        <Modal.Footer className='flex gap-4 max-sm:flex-wrap'>
          {bot.is_loading ? (
            <Button variant='secondary' disabled className='max-sm:flex-auto sm:w-full'>
              <Spinner size='xs' />
            </Button>
          ) : bot.is_enabled ? (
            <>
              <Button
                variant='danger'
                className='max-sm:flex-auto sm:w-full'
                onClick={() => handleActionClick(Action.Stop)}
              >
                {t('stopButton')}
              </Button>
              <Button
                variant='success'
                className='max-sm:flex-auto sm:w-full'
                onClick={() => handleActionClick(Action.Restart)}
              >
                {t('restartButton')}
              </Button>
            </>
          ) : (
            <Button
              variant='success'
              className='max-sm:flex-auto sm:w-full'
              onClick={() => handleActionClick(Action.Start)}
            >
              {t('startButton')}
            </Button>
          )}
          <Button
            variant='danger'
            className='max-sm:flex-auto sm:w-full'
            onClick={handleDeleteClick}
          >
            {t('deleteButton')}
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}

export default TelegramBotModal;
