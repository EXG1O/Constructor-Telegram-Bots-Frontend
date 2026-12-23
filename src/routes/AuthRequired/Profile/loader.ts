import { redirect } from 'react-router-dom';
import i18n from 'i18n';

import { RouteID } from 'routes';

import { createMessageToast } from 'components/ui/ToastContainer';

import { prefetchPaymentHistory } from './components/PaymentHistoryBlock/loader';
import { prefetchRefreshTokens } from './components/RefreshTokensBlock/loader';

import reverse from 'utils/reverse';

async function loader(): Promise<null> {
  try {
    await Promise.all([prefetchPaymentHistory(), prefetchRefreshTokens()]);
  } catch {
    createMessageToast({
      message: i18n.t('messages.loader.error'),
      level: 'error',
    });
    throw redirect(reverse(RouteID.Home));
  }
  return null;
}

export default loader;
