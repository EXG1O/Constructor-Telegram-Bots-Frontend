import React, { type HTMLAttributes, type ReactElement } from 'react';
import { useLocation, useNavigation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  extendedTelegramBotsGetTelegramBotOptions,
  extendedUsersGetUserOptions,
} from 'tanstack-query/queries';

import { RouteID } from 'routes';

import LoginButton from 'components/shared/LoginButton';
import Button from 'components/ui/Button';
import Spinner from 'components/ui/Spinner';

import LanguagesDropdown from './components/LanguagesDropdown';
import TelegramBotDropdown from './components/TelegramBotDropdown';
import UserDropdown from './components/UserDropdown';

import useTelegramBotID from 'hooks/useTelegramBotID';

import cn from 'utils/cn';
import reverse from 'utils/reverse';

export interface HeaderButtonsProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {}

function HeaderButtons({ className, ...props }: HeaderButtonsProps): ReactElement {
  const telegramBotID = useTelegramBotID();

  const userQuery = useQuery({
    ...extendedUsersGetUserOptions(),
    notifyOnChangeProps: ['isSuccess'],
  });
  const telegramBotQuery = useQuery({
    ...extendedTelegramBotsGetTelegramBotOptions({ path: { id: telegramBotID ?? 0 } }),
    notifyOnChangeProps: ['isSuccess'],
    enabled: Boolean(telegramBotID),
  });

  const routeLocation = useLocation();
  const routeNavigation = useNavigation();
  const location = routeNavigation.location ?? routeLocation;

  const isUserLoggingIn: boolean = location.pathname.startsWith(reverse(RouteID.Login));

  return (
    <div
      {...props}
      className={cn(
        'flex',
        'flex-auto',
        'flex-nowrap',
        'items-center',
        'gap-2',
        'lg:justify-end',
        'xl:col-span-1',
        className,
      )}
    >
      <LanguagesDropdown />
      {userQuery.isSuccess ? (
        <>
          <UserDropdown />
          {telegramBotQuery.isSuccess && <TelegramBotDropdown />}
        </>
      ) : !isUserLoggingIn ? (
        <LoginButton />
      ) : (
        <Button variant='dark' disabled>
          <Spinner size='xs' />
        </Button>
      )}
    </div>
  );
}

export default HeaderButtons;
