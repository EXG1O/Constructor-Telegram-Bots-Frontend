import { useContext } from 'react';

import CarouselContext from '../contexts/CarouselContext';

function useCarousel() {
  const context = useContext(CarouselContext);

  if (context === undefined) {
    throw new Error('useCarousel must be used with a CarouselContext.');
  }

  return context;
}

export default useCarousel;
