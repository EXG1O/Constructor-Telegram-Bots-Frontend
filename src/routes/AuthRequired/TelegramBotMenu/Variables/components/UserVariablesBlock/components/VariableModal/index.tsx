import React, { type ReactElement, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, type FormikHelpers } from 'formik';
import { queryClient } from 'tanstack-query';

import type { RouteID } from 'routes';

import FormRichInputFeedback from 'components/shared/FormRichInputFeedback';
import FormSimpleInputFeedback from 'components/shared/FormSimpleInputFeedback';
import QueryFormik from 'components/shared/QueryFormik';
import TelegramRichInputLayout, {
  FORMATS,
} from 'components/shared/TelegramRichInputLayout';
import Button from 'components/ui/Button';
import Modal, { type ModalProps } from 'components/ui/Modal';
import { createMessageToast } from 'components/ui/ToastContainer';

import useRequireTelegramBotID from 'hooks/useRequireTelegramBotID';

import type { Variable, VariableRequest } from 'api';
import { TelegramBotsService } from 'api';
import {
  telegramBotsGetVariableListQueryKey,
  telegramBotsGetVariableOptions,
  telegramBotsGetVariableQueryKey,
} from 'api/client/@tanstack/react-query.gen';

import composeHandlers from 'utils/composeHandlers';

import { useVariableModalStore } from './store';

interface FormValues {
  name: string;
  value: string;
  description: string;
}

export interface VariableModalProps extends Omit<ModalProps, 'show' | 'loading'> {}

const DEFAULT_FORM_VALUES: FormValues = {
  name: '',
  value: '',
  description: '',
};

function getInitialFormValues(snapshot: Variable | null): FormValues {
  if (!snapshot) {
    return DEFAULT_FORM_VALUES;
  }

  const { name, value, description } = snapshot;

  return { name, value, description };
}

function VariableModal({
  onHide,
  onHidden,
  ...props
}: VariableModalProps): ReactElement {
  const { t } = useTranslation<`${RouteID.TelegramBotMenuVariables}`, any>(
    'telegram-bot-menu-variables',
    { keyPrefix: 'userVariablesBlock.variableModal' },
  );

  const botID = useRequireTelegramBotID();

  const variableID = useVariableModalStore((state) => state.variableID);
  const action = useVariableModalStore((state) => state.action);
  const isShow = useVariableModalStore((state) => state.isShow);
  const hideModal = useVariableModalStore((state) => state.hideModal);
  const handleHide = composeHandlers(hideModal, onHide);

  const formID = useId();

  async function handleSubmit(
    { name, value, description }: FormValues,
    { setFieldError }: FormikHelpers<FormValues>,
  ): Promise<void> {
    const data: VariableRequest = { name, value, description };

    const { error } = await (variableID
      ? TelegramBotsService.updateVariable({
          path: { telegramBotId: botID, id: variableID },
          body: data,
        })
      : TelegramBotsService.createVariable({
          path: { telegramBotId: botID },
          body: data,
        }));

    if (error) {
      for (const item of error.errors) {
        if (!item.attr) continue;
        setFieldError(item.attr, item.detail);
      }
      createMessageToast({
        message: t(
          action === 'edit'
            ? 'messages.editVariable.error'
            : 'messages.addVariable.error',
        ),
        level: 'error',
      });
      return;
    }

    await queryClient.invalidateQueries({
      queryKey: telegramBotsGetVariableListQueryKey({ path: { telegramBotId: botID } }),
    });

    if (variableID) {
      queryClient.invalidateQueries({
        queryKey: telegramBotsGetVariableQueryKey({
          path: { telegramBotId: botID, id: variableID },
        }),
        refetchType: 'none',
      });
    }

    handleHide();
    createMessageToast({
      message: t(
        action === 'edit'
          ? 'messages.editVariable.success'
          : 'messages.addVariable.success',
      ),
      level: 'success',
    });
  }

  function handleQueryError(): void {
    handleHide();
    createMessageToast({
      message: t('messages.getVariable.error'),
      level: 'error',
    });
  }

  return (
    <QueryFormik
      visible={isShow}
      queryOptions={{
        ...telegramBotsGetVariableOptions({
          path: { telegramBotId: botID, id: variableID ?? 0 },
        }),
        staleTime: 1000 * 60 * 5,
        enabled: Boolean(variableID),
      }}
      getInitialValues={getInitialFormValues}
      onQueryError={handleQueryError}
      validateOnBlur={false}
      validateOnChange={false}
      onSubmit={handleSubmit}
    >
      {({ formik, isLoading }) => (
        <Modal
          {...props}
          show={isShow}
          loading={isLoading}
          onHide={handleHide}
          onHidden={composeHandlers(formik.resetForm, onHidden)}
        >
          <Modal.Content>
            <Modal.Header closeButton>
              <Modal.Title>
                {t('title', { context: action as 'add' | 'edit' })}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body asChild>
              <Form id={formID} className='flex flex-col gap-2'>
                <FormSimpleInputFeedback
                  name='name'
                  placeholder={t('nameInput.placeholder')}
                />
                <FormRichInputFeedback
                  name='value'
                  height='220px'
                  formats={FORMATS}
                  placeholder={t('valueInput.placeholder')}
                >
                  <TelegramRichInputLayout />
                </FormRichInputFeedback>
                <FormSimpleInputFeedback
                  name='description'
                  placeholder={t('descriptionInput.placeholder')}
                />
              </Form>
            </Modal.Body>
            <Modal.Footer>
              <Button type='submit' form={formID} variant='success' className='w-full'>
                {t('actionButton', { context: action as 'add' | 'edit' })}
              </Button>
            </Modal.Footer>
          </Modal.Content>
        </Modal>
      )}
    </QueryFormik>
  );
}

export default VariableModal;
