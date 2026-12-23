import { Mode } from '../components/BlockToolbar/components/ModeTabs';

import type { TelegramBotsGetChatListData } from 'api';

export type ModeAPIParams = Pick<
  NonNullable<TelegramBotsGetChatListData['query']>,
  'is_allowed' | 'is_blocked'
>;

function convertModeToAPIParams(mode: Mode): ModeAPIParams {
  return {
    ...(mode === Mode.Allowed && { is_allowed: true }),
    ...(mode === Mode.Blocked && { is_blocked: true }),
  };
}

export default convertModeToAPIParams;
