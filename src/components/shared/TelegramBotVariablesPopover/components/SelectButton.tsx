import React, { type ReactElement } from 'react';
import { ArrowRight } from 'lucide-react';

import type { ButtonProps } from 'components/ui/Button';
import IconButton from 'components/ui/IconButton';
import Popover from 'components/ui/Popover';

import useTelegramBotVariablesPopover from '../hooks/useTelegramBotVariablesPopover';

import composeHandlers from 'utils/composeHandlers';

export interface SelectButtonProps extends Omit<ButtonProps, 'size' | 'children'> {
  variable: string;
}

function SelectButton({
  variable,
  onClick,
  ...props
}: SelectButtonProps): ReactElement {
  const { onSelect } = useTelegramBotVariablesPopover();

  return (
    <Popover.Close asChild>
      <IconButton
        {...props}
        size='sm'
        onClick={composeHandlers((_event) => onSelect(variable), onClick)}
      >
        <ArrowRight />
      </IconButton>
    </Popover.Close>
  );
}

export default SelectButton;
