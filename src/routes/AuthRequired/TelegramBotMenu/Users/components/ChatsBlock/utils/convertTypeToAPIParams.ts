import { Type } from '../components/BlockToolbar/components/TypeTabs';

import type { TelegramBotsGetChatListData } from 'api';
import { ChatType } from 'api';

export type TypeAPIParams = Pick<
  NonNullable<TelegramBotsGetChatListData['query']>,
  'type'
>;

const TYPE_MAP: Record<Exclude<Type, Type.All>, ChatType> = {
  [Type.Private]: ChatType.Private,
  [Type.Group]: ChatType.Group,
  [Type.Supergroup]: ChatType.Supergroup,
  [Type.Channel]: ChatType.Channel,
};

function convertTypeToAPIParams(type: Type): TypeAPIParams {
  return { ...(type !== Type.All && { type: TYPE_MAP[type] }) };
}

export default convertTypeToAPIParams;
