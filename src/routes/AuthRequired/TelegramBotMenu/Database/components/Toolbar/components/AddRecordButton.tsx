import React, { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { RouteID } from 'routes';

import PlusButton, { type PlusButtonProps } from 'components/shared/PlusButton';

import AddRecordModal from './AddRecordModal';

import cn from 'utils/cn';
import composeHandlers from 'utils/composeHandlers';

export interface AddRecordButtonProps extends Omit<
  PlusButtonProps,
  'size' | 'variant' | 'children'
> {}

function AddRecordButton({
  className,
  onClick,
  ...props
}: AddRecordButtonProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuDatabase}`, any>(
    'telegram-bot-menu-database',
    { keyPrefix: 'toolbar.addRecordButton' },
  );

  const [isShowModal, setIsShowModal] = useState<boolean>(false);

  function handleClick(_event: React.MouseEvent<HTMLButtonElement>): void {
    setIsShowModal(true);
  }

  function handleHide(): void {
    setIsShowModal(false);
  }

  return (
    <>
      <AddRecordModal show={isShowModal} onHide={handleHide} />
      <PlusButton
        {...props}
        size='sm'
        variant='dark'
        className={cn('max-md:w-full', className)}
        onClick={composeHandlers(handleClick, onClick)}
      >
        {t('text')}
      </PlusButton>
    </>
  );
}

export default AddRecordButton;
