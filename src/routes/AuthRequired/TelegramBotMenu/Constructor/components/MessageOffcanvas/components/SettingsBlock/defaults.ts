import type { Settings, SettingsBlockFormValues } from './types';

export const DEFAULT_SETTINGS: Settings = {
  reply_to_user_message: false,
  send_as_new_message: true,
};
export const DEFAULT_SETTINGS_BLOCK_FORM_VALUES: SettingsBlockFormValues = {
  settings: DEFAULT_SETTINGS,
};
