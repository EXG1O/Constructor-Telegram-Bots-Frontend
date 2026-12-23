import React, { forwardRef, type HTMLAttributes, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Slot } from '@radix-ui/react-slot';
import { useQuery } from '@tanstack/react-query';
import formatDate from 'i18n/formatDate';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import Table from 'components/ui/Table';

import APIToken from './components/APIToken';
import PrivateSwitch from './components/PrivateSwitch';

import StorageProgressBar from '../StorageProgressBar';

import BotIDContext from './contexts/BotIDContext';

import type { TelegramBot } from 'api';

import cn from 'utils/cn';

export interface TelegramBotContentProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'size' | 'children'
> {
  initialBot: TelegramBot;
}

const TelegramBotContent = forwardRef<HTMLTableElement, TelegramBotContentProps>(
  ({ initialBot, className, ...props }, ref) => {
    const { t } = useTranslation('components', { keyPrefix: 'telegramBotContent' });

    const [isPooling, setPooling] = useState<boolean>(initialBot.is_loading);

    const { data: bot } = useQuery({
      ...extendedTelegramBotsGetTelegramBotOptions({ path: { id: initialBot.id } }),
      initialData: initialBot,
      refetchInterval: isPooling ? 1000 * 5 : false,
    });

    useEffect(() => {
      setPooling(bot.is_loading);
    }, [bot.is_loading]);

    return (
      <BotIDContext.Provider value={bot.id}>
        <Table {...props} ref={ref} size='sm' className={cn('align-middle', className)}>
          <Table.Body>
            <Table.Row>
              <Table.Head scope='row'>{t('table.status.header')}:</Table.Head>
              <Slot className='w-full'>
                {bot.is_loading ? (
                  <Table.Cell className='text-secondary'>
                    {t('table.status.loading')}
                  </Table.Cell>
                ) : bot.is_enabled ? (
                  <Table.Cell className='text-success'>
                    {t('table.status.enabled')}
                  </Table.Cell>
                ) : (
                  <Table.Cell className='text-danger'>
                    {t('table.status.disabled')}
                  </Table.Cell>
                )}
              </Slot>
            </Table.Row>
            <Table.Row>
              <Table.Head scope='row' className='text-nowrap'>
                {t('table.apiToken.header')}:
              </Table.Head>
              <Table.Cell>
                <APIToken />
              </Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Head scope='row'>{t('table.private.header')}:</Table.Head>
              <Table.Cell>
                <PrivateSwitch />
              </Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Head scope='row'>{t('table.storage.header')}:</Table.Head>
              <Table.Cell>
                <StorageProgressBar
                  storageSize={bot.storage_size}
                  usedStorageSize={bot.used_storage_size}
                />
              </Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Head scope='row'>{t('table.addedDate.header')}:</Table.Head>
              <Table.Cell>{formatDate(bot.added_date)}</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      </BotIDContext.Provider>
    );
  },
);
TelegramBotContent.displayName = 'TelegramBotContent';

export default TelegramBotContent;
