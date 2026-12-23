import React, { type ReactElement, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, Formik, type FormikHelpers } from 'formik';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import FormCheckFeedback from 'components/shared/FormCheckFeedback';
import FormSimpleInputFeedback from 'components/shared/FormSimpleInputFeedback';
import Button from 'components/ui/Button';
import Modal, { type ModalProps } from 'components/ui/Modal';
import { createMessageToast } from 'components/ui/ToastContainer';

import type { TelegramBotRequest } from 'api';
import { TelegramBotsService } from 'api';
import { telegramBotsGetTelegramBotListQueryKey } from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';

type FormValues = Required<TelegramBotRequest>;

export interface AddBotModalProps extends Omit<ModalProps, 'loading' | 'children'> {}

const DEFAULT_FORM_VALUES: FormValues = {
  api_token: '',
  is_private: false,
};

function AddBotModal({ onHide, onHidden, ...props }: AddBotModalProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBots}`, any>('telegram-bots', {
    keyPrefix: 'addBotModal',
  });

  const formID = useId();

  async function handleSubmit(
    values: FormValues,
    { setFieldError }: FormikHelpers<FormValues>,
  ): Promise<void> {
    const { error } = await TelegramBotsService.createTelegramBot({
      body: values,
    });

    if (error) {
      for (const item of error.errors) {
        if (!item.attr) continue;
        setFieldError(item.attr, item.detail);
      }
      createMessageToast({
        message: t('messages.error'),
        level: 'error',
      });
      return;
    }

    await queryClient.invalidateQueries({
      queryKey: telegramBotsGetTelegramBotListQueryKey(),
    });
    onHide?.();
    createMessageToast({
      message: t('messages.success'),
      level: 'success',
    });
  }

  return (
    <Formik
      initialValues={DEFAULT_FORM_VALUES}
      validateOnBlur={false}
      validateOnChange={false}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting, resetForm }) => (
        <Modal
          {...props}
          loading={isSubmitting}
          onHide={onHide}
          onHidden={composeHandlers(resetForm, onHidden)}
        >
          <Modal.Content>
            <Modal.Header closeButton>
              <Modal.Title>{t('title')}</Modal.Title>
            </Modal.Header>
            <Modal.Body asChild>
              <Form id={formID} className='flex flex-col gap-2'>
                <FormSimpleInputFeedback
                  name='api_token'
                  placeholder={t('tokenInput.placeholder')}
                />
                <FormCheckFeedback
                  type='switch'
                  name='is_private'
                  label={t('privateSwitch.label')}
                />
              </Form>
            </Modal.Body>
            <Modal.Footer>
              <Button type='submit' form={formID} variant='success' className='w-full'>
                {t('actionButton')}
              </Button>
            </Modal.Footer>
          </Modal.Content>
        </Modal>
      )}
    </Formik>
  );
}

export default AddBotModal;
