import React, { lazy, memo, type ReactElement, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { useSuspenseQuery } from '@tanstack/react-query';
import { queryClient } from 'tanstack-query';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import type { RouteID } from 'routes';

import QueryFormik from 'components/shared/QueryFormik';
import Offcanvas, { type OffcanvasProps } from 'components/ui/Offcanvas';
import { createMessageToast } from 'components/ui/ToastContainer';

import {
  DEFAULT_DOCUMENTS,
  DEFAULT_DOCUMENTS_BLOCK_FORM_VALUES,
} from './components/DocumentsBlock/defaults';
import type {
  Document,
  DocumentsBlockFormValues,
} from './components/DocumentsBlock/types';
import {
  DEFAULT_IMAGES,
  DEFAULT_IMAGES_BLOCK_FORM_VALUES,
} from './components/ImagesBlock/defaults';
import type { Image, ImagesBlockFormValues } from './components/ImagesBlock/types';
import type { KeyboardRow } from './components/KeyboardBlock/components/DraggableKeyboard';
import { DEFAULT_STYLE } from './components/KeyboardBlock/components/KeyboardButtonPopover/components/StyleSelect';
import { DEFAULT_TYPE } from './components/KeyboardBlock/components/KeyboardTypeTabs/defaults';
import { Type } from './components/KeyboardBlock/components/KeyboardTypeTabs/enums';
import {
  DEFAULT_KEYBOARD,
  DEFAULT_KEYBOARD_BLOCK_FORM_VALUES,
} from './components/KeyboardBlock/defaults';
import type { KeyboardBlockFormValues } from './components/KeyboardBlock/types';
import {
  DEFAULT_SETTINGS,
  DEFAULT_SETTINGS_BLOCK_FORM_VALUES,
} from './components/SettingsBlock/defaults';
import type { SettingsBlockFormValues } from './components/SettingsBlock/types';
import {
  DEFAULT_TEXT,
  DEFAULT_TEXT_BLOCK_FORM_VALUES,
} from './components/TextBlock/defaults';
import type { TextBlockFormValues } from './components/TextBlock/types';

import { DEFAULT_NAME_BLOCK_FORM_VALUES } from '../NameBlock/defaults';
import type { NameBlockFormValues } from '../NameBlock/types';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import useBlockFormikSubmit from '../../hooks/useBlockFormikSubmit';

import {
  type DiagramMessage,
  type Message,
  MessageKeyboardType,
  type MessageKeyboardTypeEnum,
  type MessageRequestWritable,
} from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetDiagramMessageListQueryKey,
  telegramBotsGetDiagramMessageQueryKey,
  telegramBotsGetMessageListQueryKey,
  telegramBotsGetMessageOptions,
  telegramBotsGetMessageQueryKey,
  telegramBotsGetTelegramBotQueryKey,
} from 'api/client/@tanstack/react-query.gen';
import fetchFile from 'api/utils/fetchFile';
import formDataBodySerializer from 'api/utils/formDataBodySerializer';

import composeHandlers from 'utils/composeHandlers';

import { NodeType } from '../../enums';
import { extendedTelegramBotsGetDiagramMessageOptions } from '../../queries';
import calcMediaSize from '../../utils/calcMediaSize';
import { useMessageOffcanvasStore } from './store';

const OffcanvasContent = lazy(() => import('./components/OffcanvasContent'));

interface Snapshot {
  message: Message;
  images: Image[];
  documents: Document[];
}

interface FormValues
  extends
    NameBlockFormValues,
    SettingsBlockFormValues,
    ImagesBlockFormValues,
    DocumentsBlockFormValues,
    TextBlockFormValues,
    KeyboardBlockFormValues {
  show_images_block: boolean;
  show_documents_block: boolean;
  show_text_block: boolean;
  show_keyboard_block: boolean;
}

export interface MessageOffcanvasProps extends Omit<
  OffcanvasProps,
  'show' | 'loading' | 'children'
> {}

const DEFAULT_FORM_VALUES: FormValues = {
  ...DEFAULT_NAME_BLOCK_FORM_VALUES,
  ...DEFAULT_SETTINGS_BLOCK_FORM_VALUES,
  ...DEFAULT_IMAGES_BLOCK_FORM_VALUES,
  ...DEFAULT_DOCUMENTS_BLOCK_FORM_VALUES,
  ...DEFAULT_TEXT_BLOCK_FORM_VALUES,
  ...DEFAULT_KEYBOARD_BLOCK_FORM_VALUES,

  show_images_block: false,
  show_documents_block: false,
  show_text_block: false,
  show_keyboard_block: false,
};

function getInitialFormValues(snapshot: Snapshot | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const {
    message: { name, settings, text, keyboard },
    images,
    documents,
  } = snapshot;

  return {
    name,
    settings: {
      reply_to_user_message:
        settings.reply_to_user_message ?? DEFAULT_SETTINGS.reply_to_user_message,
      send_as_new_message:
        settings.send_as_new_message ?? DEFAULT_SETTINGS.send_as_new_message,
    },
    images: images.length ? images : DEFAULT_IMAGES,
    documents: documents.length ? documents : DEFAULT_DOCUMENTS,
    text: text ?? DEFAULT_TEXT,
    keyboard: keyboard
      ? {
          type: keyboard.type ?? DEFAULT_TYPE,
          default_type_only: {
            settings: {
              is_compact:
                keyboard.is_compact ??
                DEFAULT_KEYBOARD.default_type_only.settings.is_compact,
              hide_on_click:
                keyboard.hide_on_click ??
                DEFAULT_KEYBOARD.default_type_only.settings.hide_on_click,
              is_persistent:
                keyboard.is_persistent ??
                DEFAULT_KEYBOARD.default_type_only.settings.is_persistent,
            },
            input_placeholder:
              keyboard.input_placeholder ??
              DEFAULT_KEYBOARD.default_type_only.input_placeholder,
            show_input_placeholder: Boolean(keyboard.input_placeholder),
          },
          rows: keyboard.buttons.reduce<KeyboardRow[]>(
            (rows, { id, row: rowIndex, position: buttonIndex, text, url, style }) => {
              if (!rows[rowIndex]) {
                rows[rowIndex] = {
                  draggableId: crypto.randomUUID(),
                  buttons: [],
                };
              }

              rows[rowIndex].buttons[buttonIndex] = {
                id,
                draggableId: crypto.randomUUID(),
                text,
                url: url ?? null,
                style: style ?? DEFAULT_STYLE,
              };

              return rows;
            },
            [],
          ),
        }
      : DEFAULT_KEYBOARD,

    show_images_block: Boolean(snapshot.message.images?.length),
    show_documents_block: Boolean(snapshot.message.documents?.length),
    show_text_block: text !== null,
    show_keyboard_block: Boolean(keyboard),
  };
}

function MessageOffcanvas({
  onHide,
  onHidden,
  ...props
}: MessageOffcanvasProps): ReactElement {
  const { t, i18n } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'messageOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const messageID = useMessageOffcanvasStore((state) => state.id);
  const action = useMessageOffcanvasStore((state) => state.action);
  const isShow = useMessageOffcanvasStore((state) => state.isShow);
  const hideOffcanvas = useMessageOffcanvasStore((state) => state.hideOffcanvas);
  const setUsedStorageSize = useMessageOffcanvasStore(
    (state) => state.setUsedStorageSize,
  );
  const handleHide = composeHandlers(hideOffcanvas, onHide);

  const { data: bot } = useSuspenseQuery({
    ...extendedTelegramBotsGetTelegramBotOptions({ path: { id: botID } }),
    select: ({ storage_size, used_storage_size }) => ({
      storage_size,
      used_storage_size,
    }),
  });

  const handleSubmit = useBlockFormikSubmit<Message, DiagramMessage, FormValues>(
    () => ({
      messages: {
        add: {
          success: t('messages.addMessage.success'),
          error: t('messages.addMessage.error'),
        },
        edit: {
          success: t('messages.editMessage.success'),
          error: t('messages.editMessage.error'),
        },
      },
      type: NodeType.Message,
      action,
      diagramBlockQueryOptions: (id) =>
        extendedTelegramBotsGetDiagramMessageOptions({
          path: { telegramBotId: botID, id },
        }),
      saveBlock: async ({
        name,
        settings,
        images,
        documents,
        text,
        keyboard,
        show_images_block,
        show_documents_block,
        show_text_block,
        show_keyboard_block,
        x,
        y,
      }) => {
        let hasValidationError: boolean = false;

        if (
          !show_images_block &&
          !show_documents_block &&
          !show_text_block &&
          !show_keyboard_block
        ) {
          createMessageToast({
            message: t('messages.validation.error', { context: 'noAddons' }),
            level: 'error',
          });
          hasValidationError = true;
        }

        if (show_keyboard_block && !show_text_block) {
          createMessageToast({
            message: t('messages.validation.error', {
              context: 'keyboardRequiresText',
            }),
            level: 'error',
          });
          hasValidationError = true;
        }

        if (
          show_keyboard_block &&
          keyboard.type !== Type.Removal &&
          !keyboard.rows.length
        ) {
          createMessageToast({
            message: t('messages.validation.error', {
              context: 'keyboardRequiresButtons',
            }),
            level: 'error',
          });
          hasValidationError = true;
        }

        if (hasValidationError) {
          throw Error();
        }

        const data: MessageRequestWritable = {
          name,
          settings,
          images:
            show_images_block && images.length
              ? images.map(({ id, file, from_url }, index) => ({
                  id,
                  position: index,
                  file,
                  from_url,
                }))
              : null,
          documents:
            show_documents_block && documents.length
              ? documents.map(({ id, file, from_url }, index) => ({
                  id,
                  position: index,
                  file,
                  from_url,
                }))
              : null,
          text: show_text_block ? text : null,
          keyboard: show_keyboard_block
            ? keyboard.type === Type.Removal
              ? {
                  type: MessageKeyboardType.Removal,
                }
              : {
                  // Request enum is a separate generated type with the same values; cast is required
                  type: keyboard.type as unknown as MessageKeyboardTypeEnum,
                  ...(keyboard.type === MessageKeyboardType.Default && {
                    is_compact: keyboard.default_type_only.settings.is_compact,
                    hide_on_click: keyboard.default_type_only.settings.hide_on_click,
                    is_persistent: keyboard.default_type_only.settings.is_persistent,
                    input_placeholder: keyboard.default_type_only.show_input_placeholder
                      ? keyboard.default_type_only.input_placeholder
                      : null,
                  }),
                  buttons: keyboard.rows.reduce<any[]>((buttons, row, rowIndex) => {
                    buttons.push(
                      ...row.buttons.map(({ id, text, url, style }, buttonIndex) => ({
                        id,
                        row: rowIndex,
                        position: buttonIndex,
                        text,
                        url,
                        style,
                      })),
                    );
                    return buttons;
                  }, []),
                }
            : null,
          x,
          y,
        };

        const result = await (action === 'edit' && messageID
          ? TelegramBotsService.updateMessage({
              ...formDataBodySerializer,
              path: { telegramBotId: botID, id: messageID },
              body: data,
              throwOnError: true,
            })
          : TelegramBotsService.createMessage({
              ...formDataBodySerializer,
              path: { telegramBotId: botID },
              body: data,
              throwOnError: true,
            }));

        if (result.data) {
          await queryClient.invalidateQueries({
            queryKey: telegramBotsGetTelegramBotQueryKey({ path: { id: botID } }),
          });
        }

        queryClient.invalidateQueries({
          queryKey: telegramBotsGetMessageListQueryKey({
            path: { telegramBotId: botID },
          }),
        });
        queryClient.invalidateQueries({
          queryKey: telegramBotsGetDiagramMessageListQueryKey({
            path: { telegramBotId: botID },
          }),
          refetchType: 'none',
        });

        if (messageID) {
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetMessageQueryKey({
              path: { telegramBotId: botID, id: messageID },
            }),
            refetchType: 'none',
          });
          queryClient.invalidateQueries({
            queryKey: telegramBotsGetDiagramMessageQueryKey({
              path: { telegramBotId: botID, id: messageID },
            }),
          });
        }

        return result.data;
      },
      onHide: handleHide,
    }),
    [i18n.language, botID, messageID, action, handleHide],
  );

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getMessage.error'),
      level: 'error',
    });
  }

  async function prepareSnapshot(message: Message): Promise<Snapshot> {
    const [loadedImages, loadedDocuments] = await Promise.all([
      Promise.all(
        [...(message.images ?? [])]
          .sort((a, b) => a.position - b.position)
          .map<Promise<Image>>(async ({ id, name, url, from_url }) => {
            const file: File | null = url && name ? await fetchFile(url, name) : null;

            return {
              id,
              key: crypto.randomUUID(),
              file,
              file_url: file && URL.createObjectURL(file),
              from_url: from_url ?? null,
            };
          }),
      ),
      Promise.all(
        [...(message.documents ?? [])]
          .sort((a, b) => a.position - b.position)
          .map<Promise<Document>>(async ({ id, name, url, from_url }) => ({
            id,
            key: crypto.randomUUID(),
            file: url && name ? await fetchFile(url, name) : null,
            from_url: from_url ?? null,
          })),
      ),
    ]);

    setUsedStorageSize(
      bot.used_storage_size -
        ((message.images && message.images.length ? calcMediaSize(loadedImages) : 0) +
          (message.documents && message.documents.length
            ? calcMediaSize(loadedDocuments)
            : 0)),
    );

    return { message, images: loadedImages, documents: loadedDocuments };
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetMessageOptions({
          path: { telegramBotId: botID, id: messageID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(messageID),
      }}
      prepareSnapshot={prepareSnapshot}
      getInitialValues={getInitialFormValues}
      onQueryError={handleQueryError}
      validateOnBlur={false}
      validateOnChange={false}
      onSubmit={handleSubmit}
    >
      {({ formik, isLoading }) => (
        <Offcanvas
          {...props}
          show={isShow}
          loading={isLoading}
          onHide={handleHide}
          onHidden={composeHandlers(formik.resetForm, onHidden)}
        >
          <Offcanvas.Header closeButton>
            <Offcanvas.Title>
              {t('title', { context: action as 'add' | 'edit' })}
            </Offcanvas.Title>
          </Offcanvas.Header>
          <Suspense fallback={!isLoading && <Offcanvas.Loading />}>
            <OffcanvasContent />
          </Suspense>
        </Offcanvas>
      )}
    </QueryFormik>
  );
}

export default memo(MessageOffcanvas);
