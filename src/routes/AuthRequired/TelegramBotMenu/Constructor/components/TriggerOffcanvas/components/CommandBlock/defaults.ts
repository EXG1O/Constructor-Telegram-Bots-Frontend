import type { Command, CommandBlockFormValues } from './types';

export const DEFAULT_COMMAND: Command = { command: '', description: '' };
export const DEFAULT_COMMAND_BLOCK_FORM_VALUES: CommandBlockFormValues = {
  command: DEFAULT_COMMAND,
  show_command_description: false,
};
