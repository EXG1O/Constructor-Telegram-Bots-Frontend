import React, { forwardRef, type HTMLAttributes } from 'react';
import { Slot } from '@radix-ui/react-slot';

import useModal from '../hooks/useModal';

export interface ModalFooterProps extends HTMLAttributes<HTMLDivElement> {
  asChild?: boolean;
}

const ModalFooter = forwardRef<HTMLDivElement, ModalFooterProps>(
  ({ asChild, ...props }, ref) => {
    const { loading: isLoading } = useModal();

    const Component = asChild ? Slot : 'div';

    return !isLoading && <Component {...props} ref={ref} />;
  },
);
ModalFooter.displayName = 'ModalFooter';

export default ModalFooter;
