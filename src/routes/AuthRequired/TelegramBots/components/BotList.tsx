import React, { type HTMLAttributes, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useSuspenseQuery } from '@tanstack/react-query';

import type { RouteID } from 'routes';

import BotItem from './BotItem';

import cn from 'utils/cn';

import { extendedTelegramBotsGetTelegramBotListOptions } from '../queries';

export interface BotListProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {}

function BotList({ className, ...props }: BotListProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBots}`, any>('telegram-bots', {
    keyPrefix: 'bots',
  });

  const { data: bots } = useSuspenseQuery(
    extendedTelegramBotsGetTelegramBotListOptions(),
  );

  return (
    <div
      {...props}
      className={cn(
        'w-full',
        'grid',
        'grid-cols-1',
        'lg:grid-cols-2',
        'xl:grid-cols-3',
        'gap-2',
        'lg:gap-3',
        className,
      )}
    >
      {bots.length ? (
        bots.map((bot) => <BotItem key={bot.id} bot={bot} />)
      ) : (
        <div className='w-full, rounded-md border border-outline px-3 py-2 text-center text-foreground'>
          {t('placeholders.empty')}
        </div>
      )}
    </div>
  );
}

export default BotList;
