import type {
  FormAsyncValidateOrFn,
  FormValidateOrFn,
  ReactFormExtendedApi,
} from '@tanstack/react-form';

// thumbnailUrl: 업로드 API가 돌려준 주소, 없으면 null
export type StoryFormValues = {
  title: string;
  content: string;
  thumbnailUrl: string | null;
};

type StoryValidator = FormValidateOrFn<StoryFormValues> | undefined;
type StoryAsyncValidator = FormAsyncValidateOrFn<StoryFormValues> | undefined;

export type StoryFormApi = ReactFormExtendedApi<
  StoryFormValues,
  StoryValidator,
  StoryValidator,
  StoryAsyncValidator,
  StoryValidator,
  StoryAsyncValidator,
  StoryValidator,
  StoryAsyncValidator,
  StoryValidator,
  StoryAsyncValidator,
  StoryAsyncValidator,
  unknown
>;
