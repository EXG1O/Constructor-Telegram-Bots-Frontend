import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import Block, { type BlockProps } from 'components/ui/Block';

import BlockFooter from './components/BlockFooter';
import BlockTable from './components/BlockTable';
import BlockToolbar from './components/BlockToolbar';

import cn from 'utils/cn';

export interface ChatsBlockProps extends Omit<BlockProps, 'variant' | 'children'> {}

function ChatsBlock({ className, ...props }: ChatsBlockProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuUsers}`, any>(
    'telegram-bot-menu-users',
    { keyPrefix: 'chatsBlock' },
  );

  return (
    <Block
      {...props}
      variant='light'
      className={cn('flex', 'flex-col', 'gap-2', className)}
    >
      <Block.Title>
        <h3 className='text-3xl font-semibold'>{t('title')}</h3>
      </Block.Title>
      <BlockToolbar />
      <BlockTable />
      <BlockFooter />
    </Block>
  );
}

export default ChatsBlock;
