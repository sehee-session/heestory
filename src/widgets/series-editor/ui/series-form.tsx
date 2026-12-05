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
import { Button, Input, VisuallyHidden } from '~/shared/ui';
import * as styles from './series-form.css';

type SeriesFormProps = {
  form: SeriesFormApi;
  submitLabel: string;
  // 저장 요청 중이면 true. 표지 업로드 중인지는 폼이 직접 확인한다
  pending?: boolean;
  onCancel?: () => void;
};

// 추가·수정 폼이 같이 쓰는 화면. 위젯 밖으로는 내보내지 않는다
export const SeriesForm = ({
  form,
  submitLabel,
  pending = false,
  onCancel,
}: SeriesFormProps) => {
  // 추가 폼과 수정 폼이 한 화면에 같이 있어서 입력창 id가 겹치지 않게 한다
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
      <div className={styles.fields}>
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
                <p className={styles.error} role="alert">
                  {field.state.meta.errors[0]}
                </p>
              )}
            </>
          )}
        </form.Field>
        <div className={styles.actions}>
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel}>
              취소
            </Button>
          )}
          <Button type="submit" disabled={pending || isUploading}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
};
