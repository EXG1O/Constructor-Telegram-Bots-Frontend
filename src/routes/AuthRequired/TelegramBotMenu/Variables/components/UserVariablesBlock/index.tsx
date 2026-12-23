import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import Block from 'components/ui/Block';

import Footer from './components/Footer';
import Toolbar from './components/Toolbar';
import VariableModal from './components/VariableModal';
import VariablesTable from './components/VariablesTable';

function UserVariablesBlock(): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuVariables}`, any>(
    'telegram-bot-menu-variables',
    { keyPrefix: 'userVariablesBlock' },
  );

  return (
    <>
      <VariableModal />
      <Block variant='light' className='flex flex-col gap-2'>
        <Block.Title>
          <h3 className='text-3xl font-semibold'>{t('title')}</h3>
        </Block.Title>
        <Toolbar />
        <VariablesTable />
        <Footer />
      </Block>
    </>
  );
}

export default UserVariablesBlock;
