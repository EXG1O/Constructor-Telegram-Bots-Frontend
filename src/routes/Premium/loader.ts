import { redirect } from 'react-router-dom';
import i18n from 'i18n';
import type { TOptions } from 'i18next';
import { queryClient } from 'tanstack-query';

import { RouteID } from 'routes';

import { createMessageToast } from 'components/ui/ToastContainer';

import type { SubscriptionPrice } from 'api';

import reverse from 'utils/reverse';

import { extendedPremiumGetSubscriptionPriceListOptions } from './queries';

interface StrictTOptions extends TOptions {
  ns: `${RouteID.Premium}`;
}

async function loader(): Promise<null> {
  let data: SubscriptionPrice[];

  try {
    data = await queryClient.query(extendedPremiumGetSubscriptionPriceListOptions());
  } catch {
    createMessageToast({
      message: i18n.t('messages.loader.error'),
      level: 'error',
    });
    throw redirect(reverse(RouteID.Home));
  }

  if (data.length === 0) {
    await i18n.loadNamespaces(RouteID.Premium);
    createMessageToast({
      message: i18n.t<string, StrictTOptions, string, StrictTOptions>(
        'messages.getPrices.error',
        { ns: 'premium', context: 'empty' },
      ),
      level: 'info',
    });
    throw redirect(reverse(RouteID.Home));
  }

  return null;
}

export default loader;
