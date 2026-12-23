import { ApiRequestMethod } from 'api';

export function isBodyMethod(
  method: ApiRequestMethod,
): method is ApiRequestMethod.Post | ApiRequestMethod.Put | ApiRequestMethod.Patch {
  return [ApiRequestMethod.Post, ApiRequestMethod.Put, ApiRequestMethod.Patch].includes(
    method,
  );
}
