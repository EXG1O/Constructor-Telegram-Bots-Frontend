import React, { type ReactElement } from 'react';

import Spinner, { type SpinnerProps } from 'components/ui/Spinner';

import { useCodeInputStore } from '../../../store';
import type { Size } from '../../../types';

const SIZE_MAP: Record<Size, NonNullable<SpinnerProps['size']>> = {
  sm: 'xs',
  md: 'sm',
  lg: 'md',
};

function Loading(): ReactElement {
  const size = useCodeInputStore((state) => state.size);

  return (
    <div className='flex items-center justify-center'>
      <Spinner size={SIZE_MAP[size]} />
    </div>
  );
}

export default Loading;
