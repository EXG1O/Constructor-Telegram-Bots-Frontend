import { InvoiceStatus } from 'api';

export const INVOICE_LIMIT: number = 10;
export const INVOICE_STATUSES: InvoiceStatus[] = [
  InvoiceStatus.Failed,
  InvoiceStatus.Paid,
  InvoiceStatus.Refunded,
];
