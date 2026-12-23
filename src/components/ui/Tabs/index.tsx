import React, { forwardRef, type HTMLAttributes, useMemo } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';

import TabsButton from './components/TabsButton';
import TabsContext, { type TabsContextProps } from './contexts/TabsContext';

import cn from 'utils/cn';

import { DEFAULT_SIZE } from './defaults';
import type { Size } from './types';

export const tabsVariants = cva(['flex', 'flex-wrap', 'w-full', 'bg-gray-200'], {
  variants: {
    size: {
      sm: ['rounded-sm', 'p-1'],
      md: ['rounded-md', 'p-1.5'],
      lg: ['rounded-lg', 'p-2'],
    } satisfies Record<Size, any[]>,
  },
  defaultVariants: {
    size: DEFAULT_SIZE,
  },
});

export interface TabsProps
  extends
    Omit<HTMLAttributes<HTMLDivElement>, 'onChange'>,
    Partial<Pick<TabsContextProps, 'size'>>,
    Omit<TabsContextProps, 'size'> {
  asChild?: boolean;
}

const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  (
    { asChild, size = DEFAULT_SIZE, value, className, children, onChange, ...props },
    ref,
  ) => {
    const Component = asChild ? Slot : 'div';

    const contextValue = useMemo<TabsContextProps>(
      () => ({ size, value, onChange }),
      [size, value, onChange],
    );

    return (
      <Component {...props} ref={ref} className={cn(tabsVariants({ size, className }))}>
        <TabsContext.Provider value={contextValue}>{children}</TabsContext.Provider>
      </Component>
    );
  },
);
Tabs.displayName = 'Tabs';

export default Object.assign(Tabs, { Button: TabsButton });
