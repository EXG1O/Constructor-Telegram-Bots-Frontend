import { queryOptions } from '@tanstack/react-query';

import type {
  Options,
  TelegramBotsGetDiagramActionData,
  TelegramBotsGetDiagramActionListData,
  TelegramBotsGetDiagramApiRequestData,
  TelegramBotsGetDiagramApiRequestListData,
  TelegramBotsGetDiagramBackgroundTaskData,
  TelegramBotsGetDiagramBackgroundTaskListData,
  TelegramBotsGetDiagramConditionData,
  TelegramBotsGetDiagramConditionListData,
  TelegramBotsGetDiagramDatabaseOperationData,
  TelegramBotsGetDiagramDatabaseOperationListData,
  TelegramBotsGetDiagramInvoiceData,
  TelegramBotsGetDiagramInvoiceListData,
  TelegramBotsGetDiagramMessageData,
  TelegramBotsGetDiagramMessageListData,
  TelegramBotsGetDiagramRandomizerData,
  TelegramBotsGetDiagramRandomizerListData,
  TelegramBotsGetDiagramTemporaryVariableData,
  TelegramBotsGetDiagramTemporaryVariableListData,
  TelegramBotsGetDiagramTimerData,
  TelegramBotsGetDiagramTimerListData,
  TelegramBotsGetDiagramTriggerData,
  TelegramBotsGetDiagramTriggerListData,
} from 'api';
import {
  telegramBotsGetDiagramActionListOptions,
  telegramBotsGetDiagramActionOptions,
  telegramBotsGetDiagramApiRequestListOptions,
  telegramBotsGetDiagramApiRequestOptions,
  telegramBotsGetDiagramBackgroundTaskListOptions,
  telegramBotsGetDiagramBackgroundTaskOptions,
  telegramBotsGetDiagramConditionListOptions,
  telegramBotsGetDiagramConditionOptions,
  telegramBotsGetDiagramDatabaseOperationListOptions,
  telegramBotsGetDiagramDatabaseOperationOptions,
  telegramBotsGetDiagramInvoiceListOptions,
  telegramBotsGetDiagramInvoiceOptions,
  telegramBotsGetDiagramMessageListOptions,
  telegramBotsGetDiagramMessageOptions,
  telegramBotsGetDiagramRandomizerListOptions,
  telegramBotsGetDiagramRandomizerOptions,
  telegramBotsGetDiagramTemporaryVariableListOptions,
  telegramBotsGetDiagramTemporaryVariableOptions,
  telegramBotsGetDiagramTimerListOptions,
  telegramBotsGetDiagramTimerOptions,
  telegramBotsGetDiagramTriggerListOptions,
  telegramBotsGetDiagramTriggerOptions,
} from 'api/client/@tanstack/react-query.gen';

const DEFAULT_DIAGRAM_STALE_TIME: number = 1000 * 60 * 15;

export function extendedTelegramBotsGetDiagramTriggerListOptions(
  options: Options<TelegramBotsGetDiagramTriggerListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramTriggerListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramTriggerOptions(
  options: Options<TelegramBotsGetDiagramTriggerData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramTriggerOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramMessageListOptions(
  options: Options<TelegramBotsGetDiagramMessageListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramMessageListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramMessageOptions(
  options: Options<TelegramBotsGetDiagramMessageData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramMessageOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramConditionListOptions(
  options: Options<TelegramBotsGetDiagramConditionListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramConditionListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramConditionOptions(
  options: Options<TelegramBotsGetDiagramConditionData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramConditionOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramBackgroundTaskListOptions(
  options: Options<TelegramBotsGetDiagramBackgroundTaskListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramBackgroundTaskListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramBackgroundTaskOptions(
  options: Options<TelegramBotsGetDiagramBackgroundTaskData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramBackgroundTaskOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramApiRequestListOptions(
  options: Options<TelegramBotsGetDiagramApiRequestListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramApiRequestListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramApiRequestOptions(
  options: Options<TelegramBotsGetDiagramApiRequestData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramApiRequestOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramDatabaseOperationListOptions(
  options: Options<TelegramBotsGetDiagramDatabaseOperationListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramDatabaseOperationListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramDatabaseOperationOptions(
  options: Options<TelegramBotsGetDiagramDatabaseOperationData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramDatabaseOperationOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramInvoiceListOptions(
  options: Options<TelegramBotsGetDiagramInvoiceListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramInvoiceListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramInvoiceOptions(
  options: Options<TelegramBotsGetDiagramInvoiceData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramInvoiceOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramTemporaryVariableListOptions(
  options: Options<TelegramBotsGetDiagramTemporaryVariableListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramTemporaryVariableListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramTemporaryVariableOptions(
  options: Options<TelegramBotsGetDiagramTemporaryVariableData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramTemporaryVariableOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramRandomizerListOptions(
  options: Options<TelegramBotsGetDiagramRandomizerListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramRandomizerListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramRandomizerOptions(
  options: Options<TelegramBotsGetDiagramRandomizerData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramRandomizerOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramTimerListOptions(
  options: Options<TelegramBotsGetDiagramTimerListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramTimerListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramTimerOptions(
  options: Options<TelegramBotsGetDiagramTimerData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramTimerOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramActionListOptions(
  options: Options<TelegramBotsGetDiagramActionListData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramActionListOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}

export function extendedTelegramBotsGetDiagramActionOptions(
  options: Options<TelegramBotsGetDiagramActionData>,
) {
  return queryOptions({
    ...telegramBotsGetDiagramActionOptions(options),
    staleTime: DEFAULT_DIAGRAM_STALE_TIME,
  });
}
