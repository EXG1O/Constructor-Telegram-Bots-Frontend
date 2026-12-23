import { queryOptions } from '@tanstack/react-query';

import type { Options, PremiumGetSubscriptionInvoiceListData } from 'api';
import { premiumGetSubscriptionInvoiceListOptions } from 'api/client/@tanstack/react-query.gen';

export function extendedPremiumGetSubscriptionInvoiceListOptions(
  options?: Options<PremiumGetSubscriptionInvoiceListData>,
) {
  return queryOptions({
    ...premiumGetSubscriptionInvoiceListOptions(options),
    staleTime: 1000 * 60 * 5,
  });
}
