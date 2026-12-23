import React, { type ReactElement, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, Formik, type FormikHelpers } from 'formik';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import FormCodeInputFeedback from 'components/shared/FormCodeInputFeedback';
import Button from 'components/ui/Button';
import Modal, { type ModalProps } from 'components/ui/Modal';
import { createMessageToast } from 'components/ui/ToastContainer';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import { TelegramBotsService } from 'api';
import { telegramBotsGetDatabaseRecordListQueryKey } from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';
import safeParseJSON from 'utils/safeParseJSON';

interface FormValues {
  data: string;
}

export interface AddRecordModalProps extends Omit<ModalProps, 'loading' | 'children'> {}

const DEFAULT_FORM_VALUES: FormValues = {
  data: JSON.stringify({ key: 'value' }, null, 2),
};

function AddRecordModal({
  onHide,
  onHidden,
  ...props
}: AddRecordModalProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuDatabase}`, any>(
    'telegram-bot-menu-database',
    { keyPrefix: 'addRecordModal' },
  );

  const botID = useRequireTelegramBotID();

  const formID = useId();

  async function handleSubmit(
    { data }: FormValues,
    { setFieldError }: FormikHelpers<FormValues>,
  ): Promise<void> {
    const { error } = await TelegramBotsService.createDatabaseRecord({
      path: { telegramBotId: botID },
      body: { data: safeParseJSON(data) },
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
      queryKey: telegramBotsGetDatabaseRecordListQueryKey({
        path: { telegramBotId: botID },
      }),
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
              <Form id={formID}>
                <FormCodeInputFeedback language='json' name='data' />
              </Form>
            </Modal.Body>
            <Modal.Footer>
              <Button form={formID} type='submit' variant='success' className='w-full'>
                {t('actionButton')}
              </Button>
            </Modal.Footer>
          </Modal.Content>
        </Modal>
      )}
    </Formik>
  );
}

export default AddRecordModal;
