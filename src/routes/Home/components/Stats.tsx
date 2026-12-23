import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useSuspenseQuery } from '@tanstack/react-query';

import type { RouteID } from 'routes';

import Block, { type BlockProps } from 'components/ui/Block';
import PrettyNumber from 'components/ui/PrettyNumber';

import cn from 'utils/cn';

import {
  extendedTelegramBotsGetStatsOptions,
  extendedUsersGetStatsOptions,
} from '../queries';

export interface StatsProps extends Omit<
  BlockProps,
  'size' | 'variant' | 'gradient' | 'children'
> {}

function Stats({ className, ...props }: StatsProps): ReactElement {
  const { t } = useTranslation<`${RouteID.Home}`, any>('home', { keyPrefix: 'stats' });

  const { data: userStats } = useSuspenseQuery(extendedUsersGetStatsOptions());
  const { data: telegramBotStats } = useSuspenseQuery(
    extendedTelegramBotsGetStatsOptions(),
  );

  return (
    <Block
      {...props}
      size='xl'
      variant='dark'
      gradient
      className={cn('flex', 'flex-col', className)}
    >
      <Block.Title>
        <h3 className='text-3xl font-semibold'>{t('title')}</h3>
      </Block.Title>
      <div className='flex flex-auto flex-col justify-center gap-2'>
        <PrettyNumber description={t('users.total')}>{userStats.total}</PrettyNumber>
        <PrettyNumber description={t('telegramBots.total')}>
          {telegramBotStats.telegram_bots.total}
        </PrettyNumber>
        <PrettyNumber description={t('telegramBots.enabled')}>
          {telegramBotStats.telegram_bots.enabled}
        </PrettyNumber>
        <PrettyNumber description={t('telegramBots.users')}>
          {telegramBotStats.users.total}
        </PrettyNumber>
      </div>
    </Block>
  );
}

export default Stats;
