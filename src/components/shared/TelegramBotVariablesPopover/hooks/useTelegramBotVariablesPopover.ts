import { useContext } from 'react';

import TelegramBotVariablesPopoverContext from '../contexts/TelegramBotVariablesPopoverContext';

function useTelegramBotVariablesPopover() {
  const context = useContext(TelegramBotVariablesPopoverContext);

  if (context === undefined) {
    throw new Error(
      'useTelegramBotVariablesPopover must be used with a TelegramBotVariablesPopoverContext.',
    );
  }

  return context;
}

export default useTelegramBotVariablesPopover;
