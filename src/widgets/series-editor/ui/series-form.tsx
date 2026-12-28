import {
  Button,
  Input,
  VisuallyHidden,
  HStack,
  VStack,
  Typography,
} from '@sehee-design/react';
import { useIsMutating } from '@tanstack/react-query';
import React from 'react';
import {
  SERIES_TITLE_ERROR,
  SERIES_TITLE_MAX_LENGTH,
  type SeriesFormApi,
  seriesTitleSchema,
} from '~/entities/series';
import {
  ThumbnailPicker,
  UPLOAD_IMAGE_MUTATION_KEY,
} from '~/features/upload-image';
import * as styles from './series-form.css';

type SeriesFormProps = {
  form: SeriesFormApi;
  submitLabel: string;
  pending?: boolean;
  onCancel?: () => void;
};

export const SeriesForm = ({
  form,
  submitLabel,
  pending = false,
  onCancel,
}: SeriesFormProps) => {
  const titleId = React.useId();
  const isUploading =
    useIsMutating({ mutationKey: UPLOAD_IMAGE_MUTATION_KEY }) > 0;

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="thumbnailUrl">
        {(field) => (
          <ThumbnailPicker
            label="표지"
            value={field.state.value}
            onChange={field.handleChange}
          />
        )}
      </form.Field>
      <VStack gap="sm">
        <form.Field
          name="title"
          validators={{
            onSubmit: ({ value }) =>
              seriesTitleSchema.safeParse(value).success
                ? undefined
                : SERIES_TITLE_ERROR,
          }}
        >
          {(field) => (
            <>
              <label htmlFor={titleId}>
                <VisuallyHidden>시리즈 제목</VisuallyHidden>
                <Input
                  variant="underline"
                  placeholder="시리즈 제목"
                  id={titleId}
                  name={field.name}
                  value={field.state.value}
                  maxLength={SERIES_TITLE_MAX_LENGTH}
                  aria-invalid={field.state.meta.errors.length > 0}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </label>
              {field.state.meta.errors.length > 0 && (
                <Typography variant="small" as="p" color="danger" role="alert">
                  {field.state.meta.errors[0]}
                </Typography>
              )}
            </>
          )}
        </form.Field>
        <HStack gap="sm" align="stretch" justify="end">
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel}>
              취소
            </Button>
          )}
          <Button type="submit" disabled={pending || isUploading}>
            {submitLabel}
          </Button>
        </HStack>
      </VStack>
    </form>
  );
};
