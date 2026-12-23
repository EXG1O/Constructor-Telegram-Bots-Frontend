import i18n from 'i18n';

export enum TelegramBotSystemVariablesType {
  Personal = 'personal',
  Global = 'global',
}

const ROOT_KEY_PREFIX: string = 'telegramBotSystemVariables';
const PERSONAL_KEY_PREFIX: string = `${ROOT_KEY_PREFIX}.${TelegramBotSystemVariablesType.Personal}`;
const GLOBAL_KEY_PREFIX: string = `${ROOT_KEY_PREFIX}.${TelegramBotSystemVariablesType.Global}`;

const telegramBotSystemVariables = {
  [TelegramBotSystemVariablesType.Personal]: [
    {
      name: 'CHAT_ID',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.CHAT_ID`),
    },
    {
      name: 'CHAT_TYPE',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.CHAT_TYPE`),
    },
    {
      name: 'CHAT_NAME',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.CHAT_NAME`),
    },
    {
      name: 'CHAT_USERNAME',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.CHAT_USERNAME`),
    },
    {
      name: 'CHAT_FULL_NAME',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.CHAT_FULL_NAME`),
    },
    {
      name: 'CHAT_LINK',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.CHAT_LINK`),
    },
    {
      name: 'USER_ID',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_ID`),
    },
    {
      name: 'USER_IS_BOT',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_IS_BOT`),
    },
    {
      name: 'USER_IS_PREMIUM',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_IS_PREMIUM`),
    },
    {
      name: 'USER_NAME',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_NAME`),
    },
    {
      name: 'USER_USERNAME',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_USERNAME`),
    },
    {
      name: 'USER_FIRST_NAME',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_FIRST_NAME`),
    },
    {
      name: 'USER_LAST_NAME',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_LAST_NAME`),
    },
    {
      name: 'USER_FULL_NAME',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_FULL_NAME`),
    },
    {
      name: 'USER_LANGUAGE_CODE',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_LANGUAGE_CODE`),
    },
    {
      name: 'USER_LINK',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_LINK`),
    },
    {
      name: 'USER_MESSAGE_ID',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_MESSAGE_ID`),
    },
    {
      name: 'USER_MESSAGE_TEXT',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_MESSAGE_TEXT`),
    },
    {
      name: 'USER_MESSAGE_DATE',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_MESSAGE_DATE`),
    },
    {
      name: 'USER_MESSAGE_LINK',
      getDescription: () => i18n.t(`${PERSONAL_KEY_PREFIX}.USER_MESSAGE_LINK`),
    },
  ],
  [TelegramBotSystemVariablesType.Global]: [
    {
      name: 'BOT_ID',
      getDescription: () => i18n.t(`${GLOBAL_KEY_PREFIX}.BOT_ID`),
    },
    {
      name: 'BOT_NAME',
      getDescription: () => i18n.t(`${GLOBAL_KEY_PREFIX}.BOT_NAME`),
    },
    {
      name: 'BOT_USERNAME',
      getDescription: () => i18n.t(`${GLOBAL_KEY_PREFIX}.BOT_USERNAME`),
    },
    {
      name: 'BOT_FULL_NAME',
      getDescription: () => i18n.t(`${GLOBAL_KEY_PREFIX}.BOT_FULL_NAME`),
    },
    {
      name: 'BOT_LINK',
      getDescription: () => i18n.t(`${GLOBAL_KEY_PREFIX}.BOT_LINK`),
    },
  ],
} as const satisfies Record<
  TelegramBotSystemVariablesType,
  readonly { name: string; getDescription: () => string }[]
>;

export default telegramBotSystemVariables;
