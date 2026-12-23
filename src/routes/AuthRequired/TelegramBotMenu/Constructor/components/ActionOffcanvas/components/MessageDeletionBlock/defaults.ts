import { ActionMessageDeletionTarget } from 'api';

import type { MessageDeletion, MessageDeletionBlockFormValues } from './types';

export const DEFAULT_MESSAGE_DELETION: MessageDeletion = {
  target: ActionMessageDeletionTarget.UserMessage,
};
export const DEFAULT_MESSAGE_DELETION_BLOCK_FORM_VALUES: MessageDeletionBlockFormValues =
  {
    message_deletion: DEFAULT_MESSAGE_DELETION,
  };
