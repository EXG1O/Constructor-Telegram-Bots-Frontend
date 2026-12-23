import { type LoaderFunctionArgs, redirect } from 'react-router-dom';
import i18n from 'i18n';
import type { TOptions } from 'i18next';
import { queryClient } from 'tanstack-query';

import { RouteID } from 'routes';

import { createMessageToast } from 'components/ui/ToastContainer';

import type { DocumentType } from 'api';
import isDocumentType from 'api/utils/isDocumentType';

import reverse from 'utils/reverse';

import { extendedLegalGetDocumentOptions } from './queries';

interface StrictTOptions extends TOptions {
  ns: `${RouteID.Legal}`;
}

export interface LoaderData {
  type: DocumentType;
}

async function loader({ params: { type } }: LoaderFunctionArgs): Promise<LoaderData> {
  if (!isDocumentType(type)) {
    createMessageToast({
      message: i18n.t<string, StrictTOptions, string, StrictTOptions>(
        'messages.getDocument.error',
        { ns: 'legal', context: 'notFound' },
      ),
      level: 'error',
    });
    throw redirect(reverse(RouteID.Home));
  }

  try {
    await queryClient.query(extendedLegalGetDocumentOptions({ path: { type } }));
  } catch {
    createMessageToast({
      message: i18n.t('messages.loader.error'),
      level: 'error',
    });
    throw redirect(reverse(RouteID.Home));
  }

  return { type };
}

export default loader;
