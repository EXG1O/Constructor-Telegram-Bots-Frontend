import { queryOptions } from '@tanstack/react-query';

import type { Options, PremiumGetSubscriptionPriceListData } from 'api';
import { premiumGetSubscriptionPriceListOptions } from 'api/client/@tanstack/react-query.gen';

export function extendedPremiumGetSubscriptionPriceListOptions(
  options?: Options<PremiumGetSubscriptionPriceListData>,
) {
  return queryOptions({
    ...premiumGetSubscriptionPriceListOptions(options),
    staleTime: 1000 * 60 * 5,
  });
}
