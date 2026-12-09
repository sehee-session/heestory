import { ClientError } from 'graphql-request';
import { SERIES_ERROR } from '~/entities/series';

const getMessages = (error: unknown) =>
  error instanceof ClientError
    ? (error.response.errors ?? []).map(({ message }) => message)
    : [];

const hasMessage = (messages: string[], texts: string[]) =>
  messages.some((message) => texts.some((text) => message.includes(text)));

export const getSeriesSaveError = (error: unknown) => {
  const messages = getMessages(error);

  if (hasMessage(messages, ['series is full'])) {
    return SERIES_ERROR.FULL;
  }

  if (
    hasMessage(messages, [
      'series not owned by story author',
      'stories_series_fkey',
    ])
  ) {
    return SERIES_ERROR.NOT_FOUND;
  }

  return null;
};

export const getSeriesReorderError = (error: unknown) => {
  const messages = getMessages(error);

  if (hasMessage(messages, ['story ids do not match series'])) {
    return SERIES_ERROR.INVALID_INPUT;
  }

  if (hasMessage(messages, ['series not found or not owned'])) {
    return SERIES_ERROR.NOT_FOUND;
  }

  return null;
};

export const getSeriesCreateError = (error: unknown) => {
  if (hasMessage(getMessages(error), ['series limit reached'])) {
    return SERIES_ERROR.LIMIT_REACHED;
  }

  return null;
};
