import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';

import { RouteID } from 'routes';

import TelegramBotContent from 'components/shared/TelegramBotContent';
import Block, { type BlockProps } from 'components/ui/Block';
import Button from 'components/ui/Button';

import type { TelegramBot } from 'api';

import cn from 'utils/cn';
import reverse from 'utils/reverse';

export interface BotItemProps extends Omit<
  BlockProps,
  'size' | 'variant' | 'children'
> {
  bot: TelegramBot;
}

function BotItem({ bot, className, ...props }: BotItemProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBots}`, any>('telegram-bots', {
    keyPrefix: 'bots.item',
  });

  const location = useLocation();

  return (
    <Block
      {...props}
      variant='light'
      className={cn('flex', 'flex-col', 'gap-1', className)}
    >
      <Block.Title>
        <h4 className='text-2xl font-semibold'>
          <a href={`https://t.me/${bot.username}`} rel='noreferrer' target='_blank'>
            {bot.username}
          </a>
        </h4>
      </Block.Title>
      <TelegramBotContent initialBot={bot} />
      <Button asChild variant='dark'>
        <Link
          to={reverse(RouteID.TelegramBotMenuConstructor, {
            params: { telegramBotID: bot.id },
            location,
          })}
        >
          {t('menuButton')}
        </Link>
      </Button>
    </Block>
  );
}

export default BotItem;
