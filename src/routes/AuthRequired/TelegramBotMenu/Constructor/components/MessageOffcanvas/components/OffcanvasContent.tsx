import React, { type ReactElement, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Form, type FormikProps } from 'formik';
import { extendedTelegramBotsGetTelegramBotOptions } from 'tanstack-query/queries';

import type { RouteID } from 'routes';

import StorageProgressBar from 'components/shared/StorageProgressBar';
import Button from 'components/ui/Button';
import Offcanvas from 'components/ui/Offcanvas';

import DocumentsBlock from './DocumentsBlock';
import ImagesBlock from './ImagesBlock';
import KeyboardBlock from './KeyboardBlock';
import SettingsBlock from './SettingsBlock';
import TextBlock from './TextBlock';

import AddonButtonGroup from '../../AddonButtonGroup';
import FormToggleSection from '../../FormToggleSection';
import NameBlock from '../../NameBlock';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import calcMediaSize from '../../../utils/calcMediaSize';
import { useMessageOffcanvasStore } from '../store';

function OffcanvasContent(): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'messageOffcanvas' },
  );

  const botID = useRequireTelegramBotID();

  const action = useMessageOffcanvasStore((state) => state.action);
  const usedStorageSize = useMessageOffcanvasStore((state) => state.usedStorageSize);
  const setUsedStorageSize = useMessageOffcanvasStore(
    (state) => state.setUsedStorageSize,
  );

  const { data: storageSize } = useSuspenseQuery({
    ...extendedTelegramBotsGetTelegramBotOptions({ path: { id: botID } }),
    select: ({ storage_size }) => storage_size,
  });

  const formID = useId();

  function handleMediaBlockOpenChange(
    form: FormikProps<any>,
    open: boolean,
    field: 'images' | 'documents',
  ): void {
    const totalSize: number = calcMediaSize(form.values[field]);
    setUsedStorageSize((prev) => (open ? prev + totalSize : prev - totalSize));
  }

  return (
    <>
      <Offcanvas.Body asChild>
        <Form id={formID}>
          <NameBlock className='mb-3' />
          <SettingsBlock className='mb-3' />
          <FormToggleSection
            name='show_images_block'
            onOpenChange={(form, open) =>
              handleMediaBlockOpenChange(form, open, 'images')
            }
          >
            <ImagesBlock className='mb-3' />
          </FormToggleSection>
          <FormToggleSection
            name='show_documents_block'
            onOpenChange={(form, open) =>
              handleMediaBlockOpenChange(form, open, 'documents')
            }
          >
            <DocumentsBlock className='mb-3' />
          </FormToggleSection>
          <FormToggleSection name='show_text_block'>
            <TextBlock className='mb-3' />
          </FormToggleSection>
          <FormToggleSection name='show_keyboard_block'>
            <KeyboardBlock className='mb-3' />
          </FormToggleSection>
        </Form>
      </Offcanvas.Body>
      <Offcanvas.Footer className='flex flex-col gap-2'>
        <StorageProgressBar
          size='sm'
          storageSize={storageSize}
          usedStorageSize={usedStorageSize}
        />
        <AddonButtonGroup>
          <AddonButtonGroup.Button name='show_images_block'>
            {t('imagesBlock.title')}
          </AddonButtonGroup.Button>
          <AddonButtonGroup.Button name='show_documents_block'>
            {t('documentsBlock.title')}
          </AddonButtonGroup.Button>
          <AddonButtonGroup.Button name='show_text_block'>
            {t('textBlock.title')}
          </AddonButtonGroup.Button>
          <AddonButtonGroup.Button name='show_keyboard_block'>
            {t('keyboardBlock.title')}
          </AddonButtonGroup.Button>
        </AddonButtonGroup>
        <Button form={formID} type='submit' variant='success' className='w-full'>
          {t('actionButton', { context: action as 'add' | 'edit' })}
        </Button>
      </Offcanvas.Footer>
    </>
  );
}

export default OffcanvasContent;
