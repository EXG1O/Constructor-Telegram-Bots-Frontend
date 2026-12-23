import React, { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import SimpleInputFeedback, {
  type SimpleInputFeedbackProps,
} from 'components/shared/SimpleInputFeedback';
import SimpleInput from 'components/ui/SimpleInput';

import ToggleSection from './components/ToggleInnerSection';

import { useKeyboardButtonPopoverStore } from '../../store';

export type URL = string;

export interface URLInputProps extends Omit<
  SimpleInputFeedbackProps,
  'size' | 'value' | 'error' | 'placeholder' | 'children' | 'onChange'
> {}

export const DEFAULT_URL: URL = '';

function URLInput(props: URLInputProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'messageOffcanvas.keyboardBlock.keyboardButtonPopover.urlInput' },
  );

  const url = useKeyboardButtonPopoverStore((state) => state.url);
  const setURL = useKeyboardButtonPopoverStore((state) => state.setURL);
  const error = useKeyboardButtonPopoverStore<string | undefined>(
    (state) => state.errors.url,
  );

  return (
    <SimpleInputFeedback
      {...props}
      size='sm'
      inputMode='url'
      value={url}
      error={error}
      placeholder={t('placeholder')}
      onChange={setURL}
    >
      <SimpleInput.Container className='rounded-t-none border-t-0'>
        <SimpleInput.Editor />
      </SimpleInput.Container>
    </SimpleInputFeedback>
  );
}

export default Object.assign(URLInput, { ToggleSection });
