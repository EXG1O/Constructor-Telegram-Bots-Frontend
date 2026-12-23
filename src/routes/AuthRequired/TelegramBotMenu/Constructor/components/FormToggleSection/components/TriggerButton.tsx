import React, { forwardRef } from 'react';

import Button, { type ButtonProps } from 'components/ui/Button';
import Collapsible from 'components/ui/Collapsible';

import cn from 'utils/cn';

import { useFormToggleSectionStore } from '../store';

export interface TriggerButtonProps extends ButtonProps {
  openProps?: ButtonProps;
  closedProps?: ButtonProps;
}

const TriggerButton = forwardRef<HTMLButtonElement, TriggerButtonProps>(
  ({ variant, openProps, closedProps, className, ...props }, ref) => {
    const isOpen = useFormToggleSectionStore((state) => state.open);

    const {
      variant: activeVariant,
      className: activeClassName,
      ...activeProps
    } = (isOpen ? openProps : closedProps) ?? {};

    return (
      <Collapsible.Trigger asChild>
        <Button
          {...activeProps}
          {...props}
          ref={ref}
          variant={
            variant === undefined
              ? activeVariant === undefined
                ? isOpen
                  ? 'secondary'
                  : 'dark'
                : activeVariant
              : variant
          }
          className={cn(
            'w-full',
            'data-[state=open]:rounded-b-none',
            activeClassName,
            className,
          )}
        />
      </Collapsible.Trigger>
    );
  },
);
TriggerButton.displayName = 'TriggerButton';

export default TriggerButton;
