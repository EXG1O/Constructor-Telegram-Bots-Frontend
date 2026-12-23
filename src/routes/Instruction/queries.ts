import { queryOptions } from '@tanstack/react-query';

import type {
  InstructionGetSectionListData,
  InstructionGetSectionListError,
  InstructionGetSectionListResponse,
  Options,
} from 'api';
import { instructionGetSectionListOptions } from 'api/client/@tanstack/react-query.gen';

export function extendedInstructionGetSectionListOptions({
  lang,
  ...options
}: Options<InstructionGetSectionListData> & { lang: string }) {
  const baseOptions = instructionGetSectionListOptions(options);
  return queryOptions<
    InstructionGetSectionListResponse,
    InstructionGetSectionListError,
    InstructionGetSectionListResponse,
    any
  >({
    ...baseOptions,
    queryKey: [...baseOptions.queryKey, lang],
    staleTime: 1000 * 60 * 15,
  });
}
