import React, { type HTMLAttributes, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import useUsersQuery from '../hooks/useUsersQuery';

import cn from 'utils/cn';

export interface BlockFooterProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'children'
> {}

function BlockFooter({ className, ...props }: BlockFooterProps): ReactElement | null {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuUsers}`, any>(
    'telegram-bot-menu-users',
    { keyPrefix: 'usersBlock.footer' },
  );

  const { data: count } = useUsersQuery({ select: (data) => data.count });

  return count ? (
    <small
      {...props}
      className={cn('w-full', 'text-end', 'text-xs', 'text-muted', className)}
    >
      {t('count', { count })}
    </small>
  ) : null;
}

export default BlockFooter;
