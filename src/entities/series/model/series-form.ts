import type {
  FormAsyncValidateOrFn,
  FormValidateOrFn,
  ReactFormExtendedApi,
} from '@tanstack/react-form';

export type SeriesFormValues = {
  title: string;
  thumbnailUrl: string | null;
};

type SeriesValidator = FormValidateOrFn<SeriesFormValues> | undefined;
type SeriesAsyncValidator = FormAsyncValidateOrFn<SeriesFormValues> | undefined;

export type SeriesFormApi = ReactFormExtendedApi<
  SeriesFormValues,
  SeriesValidator,
  SeriesValidator,
  SeriesAsyncValidator,
  SeriesValidator,
  SeriesAsyncValidator,
  SeriesValidator,
  SeriesAsyncValidator,
  SeriesValidator,
  SeriesAsyncValidator,
  SeriesAsyncValidator,
  unknown
>;
