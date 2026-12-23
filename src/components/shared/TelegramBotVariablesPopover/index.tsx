import React, { lazy, type ReactElement, Suspense, useMemo, useState } from 'react';

import Popover, { type PopoverProps } from 'components/ui/Popover';

import Loading from './components/Loading';
import TriggerIcon from './components/TriggerIcon';
import TypeSelect, { Type } from './components/TypeSelect';
import TelegramBotVariablesPopoverContext, {
  type TelegramBotVariablesPopoverContextProps,
} from './contexts/TelegramBotVariablesPopoverContext';

const SystemVariables = lazy(() => import('./components/SystemVariables'));
const UserVariables = lazy(() => import('./components/UserVariables'));
const TemporaryVariables = lazy(() => import('./components/TemporaryVariables'));
const DatabaseRecords = lazy(() => import('./components/DatabaseRecords'));
const OtherVariables = lazy(() => import('./components/OtherVariables'));

export interface TelegramBotVariablesPopoverProps
  extends PopoverProps, TelegramBotVariablesPopoverContextProps {}

function TelegramBotVariablesPopover({
  children,
  onSelect,
  ...props
}: TelegramBotVariablesPopoverProps): ReactElement {
  const [type, setType] = useState<Type>(Type.System);

  const contextValue = useMemo<TelegramBotVariablesPopoverContextProps>(
    () => ({ onSelect }),
    [onSelect],
  );

  function handleTypeChange(event: React.ChangeEvent<HTMLSelectElement>): void {
    setType(event.target.value as Type);
  }

  return (
    <Popover {...props}>
      {children}
      <Popover.Body size='sm'>
        <TelegramBotVariablesPopoverContext.Provider value={contextValue}>
          <TypeSelect value={type} className='mb-1' onChange={handleTypeChange} />
          <Suspense fallback={<Loading />}>
            {type === Type.System ? (
              <SystemVariables />
            ) : type === Type.User ? (
              <UserVariables />
            ) : type === Type.Temporary ? (
              <TemporaryVariables />
            ) : type === Type.Database ? (
              <DatabaseRecords />
            ) : type === Type.Other ? (
              <OtherVariables />
            ) : null}
          </Suspense>
        </TelegramBotVariablesPopoverContext.Provider>
      </Popover.Body>
    </Popover>
  );
}

export default Object.assign(TelegramBotVariablesPopover, {
  Trigger: Object.assign(Popover.Trigger, { Icon: TriggerIcon }),
});
