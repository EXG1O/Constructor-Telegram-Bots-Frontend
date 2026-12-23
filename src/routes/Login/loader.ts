import { redirect } from 'react-router-dom';
import { LocalStorageKey } from 'enums/storage';
import i18n from 'i18n';
import type { TOptions } from 'i18next';

import { RouteID } from 'routes';

import { createMessageToast } from 'components/ui/ToastContainer';

import { UsersService } from 'api';

import reverse from 'utils/reverse';

interface StrictTOptions extends TOptions {
  ns: `${RouteID.Login}`;
}

function rejectLogin(): never {
  createMessageToast({
    message: i18n.t<string, StrictTOptions, string, StrictTOptions>(
      'messages.userLogin.error',
      { ns: 'login' },
    ),
    level: 'error',
  });
  throw redirect(reverse(RouteID.Home));
}

async function loader(): Promise<Response> {
  const code: string | null = new URLSearchParams(window.location.search).get('code');
  const redirectURI: string | null = window.localStorage.getItem(
    LocalStorageKey.TelegramLoginRedirectURI,
  );
  if (!code || !redirectURI) rejectLogin();

  const { data } = await UsersService.postUserLogin({
    body: { code, redirect_uri: redirectURI },
  });
  if (!data) rejectLogin();

  window.localStorage.setItem(LocalStorageKey.RefreshToken, data.refresh_token);
  window.localStorage.setItem(LocalStorageKey.AccessToken, data.access_token);

  createMessageToast({
    message: i18n.t<string, StrictTOptions, string, StrictTOptions>(
      'messages.userLogin.success',
      { ns: 'login' },
    ),
    level: 'success',
  });
  return redirect(reverse(RouteID.TelegramBots));
}

export default loader;
