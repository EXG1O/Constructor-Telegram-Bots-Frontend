import type { Webhook, WebhookBlockFormValues } from './types';

export const DEFAULT_WEBHOOK: Webhook = { url: null };
export const DEFAULT_WEBHOOK_BLOCK_FORM_VALUES: WebhookBlockFormValues = {
  webhook: DEFAULT_WEBHOOK,
};
