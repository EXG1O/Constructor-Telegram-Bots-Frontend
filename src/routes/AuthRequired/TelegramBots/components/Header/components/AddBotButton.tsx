import React, { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import PlusButton, { type PlusButtonProps } from 'components/shared/PlusButton';

import AddBotModal from './AddBotModal';

import cn from 'utils/cn';
import composeHandlers from 'utils/composeHandlers';

export interface AddBotButtonProps extends Omit<
  PlusButtonProps,
  'size' | 'variant' | 'children'
> {}

function AddBotButton({
  className,
  onClick,
  ...props
}: AddBotButtonProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBots}`, any>('telegram-bots', {
    keyPrefix: 'header.addBotButton',
  });

  const [isModalShow, setModalShow] = useState<boolean>(false);

  function handleModalHide(): void {
    setModalShow(false);
  }

  return (
    <>
      <AddBotModal show={isModalShow} onHide={handleModalHide} />
      <PlusButton
        {...props}
        variant='dark'
        className={cn('max-lg:w-full', className)}
        onClick={composeHandlers((_event) => setModalShow(true), onClick)}
      >
        {t('text')}
      </PlusButton>
    </>
  );
}

export default AddBotButton;
