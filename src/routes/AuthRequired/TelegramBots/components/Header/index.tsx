import React, { type HTMLAttributes, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import AddBotButton from './components/AddBotButton';

import cn from 'utils/cn';

export interface HeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {}

function Header({ className, ...props }: HeaderProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBots}`, any>('telegram-bots', {
    keyPrefix: 'header',
  });

  return (
    <div
      {...props}
      className={cn(
        'w-full',
        'flex',
        'flex-wrap',
        'justify-between',
        'items-center',
        'gap-1',
        'lg:gap-2',
        className,
      )}
    >
      <h2 className='text-center text-4xl font-semibold max-lg:w-full'>{t('title')}</h2>
      <AddBotButton />
    </div>
  );
}

export default Header;
