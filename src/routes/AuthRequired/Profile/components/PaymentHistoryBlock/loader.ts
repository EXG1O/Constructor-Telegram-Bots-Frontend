import { queryClient } from 'tanstack-query';

import { INVOICE_LIMIT, INVOICE_STATUSES } from './options';
import { extendedPremiumGetSubscriptionInvoiceListOptions } from './queries';
import { usePaymentHistoryBlockStore } from './store';

export async function prefetchPaymentHistory(): Promise<void> {
  const { offset } = usePaymentHistoryBlockStore.getState();

  await queryClient.query(
    extendedPremiumGetSubscriptionInvoiceListOptions({
      query: { limit: INVOICE_LIMIT, offset, statuses: INVOICE_STATUSES },
    }),
  );
}
