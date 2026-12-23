import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import Page from 'components/ui/Page';

import SystemVariablesBlock from './components/SystemVariablesBlock';
import UserVariablesBlock from './components/UserVariablesBlock';

function Variables(): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuVariables}`, any>(
    'telegram-bot-menu-variables',
  );

  return (
    <Page title={t('title')} flex gutters className='flex-auto'>
      <SystemVariablesBlock />
      <UserVariablesBlock />
    </Page>
  );
}

export default Variables;
