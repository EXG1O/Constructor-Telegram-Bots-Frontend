import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useSuspenseQuery } from '@tanstack/react-query';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import type { RouteID } from 'routes';

import Tabs, { type TabsProps } from 'components/ui/Tabs';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import { useChatsBlockStore } from '../../../store';

export enum Mode {
  All = 'all',
  Allowed = 'allowed',
  Blocked = 'blocked',
}

export interface ModeTabsProps extends Omit<
  TabsProps,
  'size' | 'value' | 'children' | 'onChange'
> {}

function ModeTabs(props: ModeTabsProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuUsers}`, any>(
    'telegram-bot-menu-users',
    { keyPrefix: 'chatsBlock.toolbar.modeTabs' },
  );

  const botID = useRequireTelegramBotID();

  const mode = useChatsBlockStore((state) => state.mode);
  const setMode = useChatsBlockStore((state) => state.setMode);

  const { data: botIsPrivate } = useSuspenseQuery({
    ...extendedTelegramBotsGetTelegramBotOptions({ path: { id: botID } }),
    select: (data) => data.is_private,
  });

  function handleChange(value: string): void {
    setMode(value as Mode);
  }

  return (
    <Tabs {...props} size='sm' value={mode} onChange={handleChange}>
      {Object.values(Mode)
        .filter((mode) => mode !== Mode.Blocked || botIsPrivate)
        .map((mode) => (
          <Tabs.Button key={mode} value={mode}>
            {t(mode as Mode)}
          </Tabs.Button>
        ))}
    </Tabs>
  );
}

export default ModeTabs;
