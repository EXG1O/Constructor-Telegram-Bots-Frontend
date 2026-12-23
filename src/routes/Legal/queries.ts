import { queryOptions } from '@tanstack/react-query';

import type { LegalGetDocumentData, Options } from 'api';
import { legalGetDocumentOptions } from 'api/client/@tanstack/react-query.gen';

export function extendedLegalGetDocumentOptions(
  options: Options<LegalGetDocumentData>,
) {
  return queryOptions({
    ...legalGetDocumentOptions(options),
    staleTime: 1000 * 60 * 15,
  });
}
