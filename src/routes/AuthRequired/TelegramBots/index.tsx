import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import Page from 'components/ui/Page';

import BotList from './components/BotList';
import Header from './components/Header';

function TelegramBots(): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBots}`, any>('telegram-bots');

  return (
    <Page title={t('title')} flex gutters className='flex-auto'>
      <Header />
      <BotList />
    </Page>
  );
}

export default TelegramBots;
