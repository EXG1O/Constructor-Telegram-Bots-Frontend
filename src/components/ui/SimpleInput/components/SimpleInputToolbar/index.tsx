import React, { forwardRef, type HTMLAttributes } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';

import ToolbarButton from './components/ToolbarButton';

import cn from 'utils/cn';

import { DEFAULT_SIZE } from '../../defaults';
import { useSimpleInputStore } from '../../store';
import type { Size } from '../../types';

export const simpleInputToolbarVariants = cva(
  ['flex', 'w-full', 'border-b', 'border-b-outline'],
  {
    variants: {
      size: {
        sm: ['gap-4', 'px-2', 'py-1'],
        md: ['gap-5.5', 'px-3', 'py-1.5'],
        lg: ['gap-7', 'px-4', 'py-2'],
      } satisfies Record<Size, any[]>,
    },
    defaultVariants: {
      size: DEFAULT_SIZE,
    },
  },
);

export interface SimpleInputToolbarProps extends HTMLAttributes<HTMLDivElement> {
  asChild?: boolean;
}

const SimpleInputToolbar = forwardRef<HTMLDivElement, SimpleInputToolbarProps>(
  ({ asChild, className, ...props }, ref) => {
    const Component = asChild ? Slot : 'div';

    const size = useSimpleInputStore((store) => store.size);

    return (
      <Component
        {...props}
        ref={ref}
        className={cn(simpleInputToolbarVariants({ size, className }))}
      />
    );
  },
);
SimpleInputToolbar.displayName = 'SimpleInputToolbar';

export default Object.assign(SimpleInputToolbar, { Button: ToolbarButton });
