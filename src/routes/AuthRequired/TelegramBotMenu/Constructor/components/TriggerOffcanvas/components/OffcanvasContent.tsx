import React, { type ReactElement, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Form } from 'formik';

import type { RouteID } from 'routes';

import Button from 'components/ui/Button';
import Offcanvas from 'components/ui/Offcanvas';

import CommandBlock from './CommandBlock';
import MessageBlock from './MessageBlock';
import StartCommandBlock from './StartCommandBlock';
import TypeBlock from './TypeBlock';
import { Type } from './TypeBlock/types';
import WebhookBlock from './WebhookBlock';

import FormToggleSection from '../../FormToggleSection';
import NameBlock from '../../NameBlock';

import { useTriggerOffcanvasStore } from '../store';

function OffcanvasContent(): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuConstructor}`, any>(
    'telegram-bot-menu-constructor',
    { keyPrefix: 'triggerOffcanvas' },
  );

  const action = useTriggerOffcanvasStore((state) => state.action);

  const formID = useId();

  return (
    <>
      <Offcanvas.Body asChild>
        <Form id={formID}>
          <NameBlock className='mb-3' />
          <TypeBlock className='mb-3' />
          <FormToggleSection
            name='type'
            getOpen={(field) => field.value === Type.StartCommand}
            className='w-full'
          >
            <StartCommandBlock />
          </FormToggleSection>
          <FormToggleSection
            name='type'
            getOpen={(field) => field.value === Type.Command}
            className='w-full'
          >
            <CommandBlock />
          </FormToggleSection>
          <FormToggleSection
            name='type'
            getOpen={(field) => field.value === Type.Message}
            className='w-full'
          >
            <MessageBlock />
          </FormToggleSection>
          <FormToggleSection
            name='type'
            getOpen={(field) => field.value === Type.Webhook}
            className='w-full'
          >
            <WebhookBlock />
          </FormToggleSection>
        </Form>
      </Offcanvas.Body>
      <Offcanvas.Footer>
        <Button form={formID} type='submit' variant='success' className='w-full'>
          {t('actionButton', { context: action as 'add' | 'edit' })}
        </Button>
      </Offcanvas.Footer>
    </>
  );
}

export default OffcanvasContent;
