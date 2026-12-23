import React, { type ReactElement } from 'react';

import Carousel, { type CarouselProps } from 'components/ui/Carousel';
import Spinner from 'components/ui/Spinner';

import ImageCarouselImage from './ImageCarouselImage';

import { useMessageOffcanvasStore } from '../../../store';
import type { Images } from '../types';

export interface ImageCarouselInnerProps extends Omit<
  CarouselProps,
  'height' | 'children'
> {
  images: Images;
}

function ImageCarouselInner({
  images,
  ...props
}: ImageCarouselInnerProps): ReactElement | null {
  const isLoading = useMessageOffcanvasStore((state) => state.isImagesLoading);

  return isLoading || images.length ? (
    <Carousel {...props} height='200px'>
      {!isLoading ? (
        images.map((image) => (
          <Carousel.Item key={image.key} className='bg-white'>
            <ImageCarouselImage image={image} />
          </Carousel.Item>
        ))
      ) : (
        <Carousel.Item className='flex items-center justify-center bg-white'>
          <Spinner size='sm' />
        </Carousel.Item>
      )}
    </Carousel>
  ) : null;
}

export default ImageCarouselInner;
