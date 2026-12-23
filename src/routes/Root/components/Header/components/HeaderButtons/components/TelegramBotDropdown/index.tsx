import React, { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { useSuspenseQuery } from '@tanstack/react-query';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import { RouteID } from 'routes';

import Button from 'components/ui/Button';
import Dropdown, { type DropdownProps } from 'components/ui/Dropdown';

import StatsModal from './components/StatsModal';
import TelegramBotModal from './components/TelegramBotModal';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import reverse from 'utils/reverse';

export interface TelegramBotDropdownProps extends Omit<DropdownProps, 'children'> {}

function TelegramBotDropdown(props: TelegramBotDropdownProps): ReactElement {
  const { t } = useTranslation<`${RouteID.Root}`, any>('root', {
    keyPrefix: 'header.telegramBotDropdown',
  });

  const location = useLocation();

  const botID = useRequireTelegramBotID();

  const { data: botUsername } = useSuspenseQuery({
    ...extendedTelegramBotsGetTelegramBotOptions({ path: { id: botID } }),
    select: (data) => data.username,
  });

  const [isShowTelegramBotModal, setIsShowTelegramBotModal] = useState<boolean>(false);
  const [isShowStatsModal, setIsShowStatsModal] = useState<boolean>(false);

  function handleTelegramBotModalHide(): void {
    setIsShowTelegramBotModal(false);
  }

  function handleTelegramBotSelect(): void {
    setIsShowTelegramBotModal(true);
  }

  function handleStatsModalHide(): void {
    setIsShowStatsModal(false);
  }

  function handleStatsSelect(): void {
    setIsShowStatsModal(true);
  }

  return (
    <>
      <TelegramBotModal
        show={isShowTelegramBotModal}
        onHide={handleTelegramBotModalHide}
      />
      <StatsModal show={isShowStatsModal} onHide={handleStatsModalHide} />
      <Dropdown {...props}>
        <Dropdown.Trigger asChild>
          <Button variant='dark' className='max-w-37.5'>
            <span className='truncate'>{botUsername}</span>
          </Button>
        </Dropdown.Trigger>
        <Dropdown.Menu hideWhenDetached>
          <Dropdown.Menu.Item onSelect={handleTelegramBotSelect}>
            {t('telegramBot')}
          </Dropdown.Menu.Item>
          <Dropdown.Menu.Item onSelect={handleStatsSelect}>
            {t('stats')}
          </Dropdown.Menu.Item>
          {Object.entries({
            [RouteID.TelegramBotMenuVariables]: t('variables'),
            [RouteID.TelegramBotMenuUsers]: t('users'),
            [RouteID.TelegramBotMenuDatabase]: t('database'),
            [RouteID.TelegramBotMenuConstructor]: t('constructor'),
          }).map(([routeID, text], index) => (
            <Dropdown.Menu.Item key={index} asChild>
              <Link
                to={reverse(routeID, { params: { telegramBotID: botID }, location })}
              >
                {text}
              </Link>
            </Dropdown.Menu.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown>
    </>
  );
}

export default TelegramBotDropdown;
