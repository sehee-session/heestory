import { ClientError } from 'graphql-request';
import { SERIES_ERROR } from '~/entities/series';

const NOT_FOUND_MESSAGES = [
  'series not owned by story author',
  'stories_series_fkey',
];

export const getSeriesSaveError = (error: unknown) => {
  if (!(error instanceof ClientError)) {
    return null;
  }

  const messages = (error.response.errors ?? []).map(({ message }) => message);

  if (messages.some((message) => message.includes('series is full'))) {
    return SERIES_ERROR.FULL;
  }

  if (
    messages.some((message) =>
      NOT_FOUND_MESSAGES.some((text) => message.includes(text)),
    )
  ) {
    return SERIES_ERROR.NOT_FOUND;
  }

  return null;
};
