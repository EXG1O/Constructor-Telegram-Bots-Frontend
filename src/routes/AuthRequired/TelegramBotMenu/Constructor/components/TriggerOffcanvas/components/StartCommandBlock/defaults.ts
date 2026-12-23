import type { StartCommand, StartCommandBlockFormValues } from './types';

export const DEFAULT_START_COMMAND: StartCommand = { payload: '', description: '' };
export const DEFAULT_START_COMMAND_BLOCK_FORM_VALUES: StartCommandBlockFormValues = {
  start_command: DEFAULT_START_COMMAND,
  show_start_command_payload: false,
  show_start_command_description: false,
};
