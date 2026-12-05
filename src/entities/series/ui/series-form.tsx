import React from 'react';
import { Button, Input, VisuallyHidden } from '~/shared/ui';
import {
  SERIES_TITLE_MAX_LENGTH,
  seriesTitleSchema,
} from '../model/series-title-schema';
import type { SeriesFormApi } from '../model/series-form';
import * as styles from './series-form.css';

export const SERIES_TITLE_ERROR = `제목은 1~${SERIES_TITLE_MAX_LENGTH}자로 입력해 주세요.`;

type SeriesFormProps = {
  form: SeriesFormApi;
  thumbnail?: React.ReactNode;
  submitLabel: string;
  disabled?: boolean;
  onCancel?: () => void;
};

export const SeriesForm = ({
  form,
  thumbnail,
  submitLabel,
  disabled,
  onCancel,
}: SeriesFormProps) => {
  // 추가 폼과 수정 폼이 한 화면에 같이 있어서 입력창 id가 겹치지 않게 한다
  const titleId = React.useId();

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    >
      {thumbnail}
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
          <Button type="submit" disabled={disabled}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
};
