import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import formatDate from 'i18n/formatDate';
import { Star } from 'lucide-react';

import type { RouteID } from 'routes';

import Block, { type BlockProps } from 'components/ui/Block';
import Pagination from 'components/ui/Pagination';
import Spinner from 'components/ui/Spinner';
import Table from 'components/ui/Table';

import type { InvoiceStatus } from 'api';

import cn from 'utils/cn';

import { INVOICE_LIMIT, INVOICE_STATUSES } from './options';
import { extendedPremiumGetSubscriptionInvoiceListOptions } from './queries';
import { usePaymentHistoryBlockStore } from './store';

export interface PaymentHistoryBlockProps extends Omit<
  BlockProps,
  'size' | 'variant' | 'children'
> {}

function PaymentHistoryBlock({
  className,
  ...props
}: PaymentHistoryBlockProps): ReactElement {
  const { t } = useTranslation<`${RouteID.Profile}`, any>('profile', {
    keyPrefix: 'paymentHistoryBlock',
  });

  const offset = usePaymentHistoryBlockStore((state) => state.offset);
  const setOffset = usePaymentHistoryBlockStore((state) => state.setOffset);

  const {
    data: pagination,
    isSuccess,
    isPlaceholderData,
  } = useQuery({
    ...extendedPremiumGetSubscriptionInvoiceListOptions({
      query: {
        limit: INVOICE_LIMIT,
        offset,
        statuses: INVOICE_STATUSES,
      },
    }),
    placeholderData: keepPreviousData,
  });

  function handlePageChange(nextOffset: number): void {
    setOffset(nextOffset);
  }

  return (
    <Block
      {...props}
      variant='light'
      className={cn('flex', 'flex-col', 'gap-2', className)}
    >
      <Block.Title>
        <h3 className='text-3xl font-semibold'>{t('title')}</h3>
      </Block.Title>
      {pagination && pagination.count > pagination.limit && (
        <div className='inline-flex justify-center max-sm:w-full'>
          <Pagination
            size='sm'
            itemCount={pagination.count}
            itemLimit={pagination.limit}
            itemOffset={pagination.offset}
            onPageChange={handlePageChange}
          />
        </div>
      )}
      <div className='w-full overflow-hidden rounded-md'>
        <Table striped className='text-nowrap'>
          {isSuccess && !isPlaceholderData ? (
            pagination.count ? (
              <>
                <Table.Header>
                  <Table.Row>
                    <Table.Head>ID</Table.Head>
                    <Table.Head>{t('table.status.header')}</Table.Head>
                    <Table.Head>{t('table.period.header')}</Table.Head>
                    <Table.Head>{t('table.amount.header')}</Table.Head>
                    <Table.Head>Telegram Charge ID</Table.Head>
                    <Table.Head>{t('table.paidDate.header')}</Table.Head>
                    <Table.Head>{t('table.createdDate.header')}</Table.Head>
                  </Table.Row>
                </Table.Header>
                <Table.Body className='text-center'>
                  {pagination.results.map((invoice) => (
                    <Table.Row key={invoice.id}>
                      <Table.Cell>{invoice.id}</Table.Cell>
                      <Table.Cell>
                        {t(`table.status.values.${invoice.status as InvoiceStatus}`)}
                      </Table.Cell>
                      <Table.Cell>
                        {t('table.period.months', { count: invoice.period_months })}
                      </Table.Cell>
                      <Table.Cell>
                        <div className='flex items-center justify-center gap-1'>
                          <span>{invoice.amount_stars}</span>
                          <Star className='size-4 fill-warning text-warning' />
                        </div>
                      </Table.Cell>
                      <Table.Cell className='min-w-75 text-wrap break-all select-all'>
                        {invoice.telegram_charge_id || '-'}
                      </Table.Cell>
                      <Table.Cell>
                        {invoice.paid_date ? formatDate(invoice.paid_date) : '-'}
                      </Table.Cell>
                      <Table.Cell>{formatDate(invoice.created_date)}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </>
            ) : (
              <Table.Body className='text-center'>
                <Table.Row>
                  <Table.Cell>{t('placeholders.empty')}</Table.Cell>
                </Table.Row>
              </Table.Body>
            )
          ) : (
            <Table.Body>
              <Table.Row>
                <Table.Cell>
                  <div className='flex w-full justify-center'>
                    <Spinner size='sm' />
                  </div>
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          )}
        </Table>
      </div>
      {isSuccess && pagination.count && (
        <small className='w-full text-end text-xs text-muted'>
          {t('footer.count', { count: pagination.count })}
        </small>
      )}
    </Block>
  );
}

export default PaymentHistoryBlock;
