import React from 'react';
import { handleMarkdownEnter } from '~/shared/lib';
import { Input, MarkdownHelper, Textarea } from '~/shared/ui';
import type { StoryFormApi } from '../model/story-form';
import * as styles from './story-form.css';

// thumbnail: 폼 맨 위에 놓을 썸네일 선택 UI. 업로드는 feature라 entities가 직접 가져올 수 없어서 페이지가 넘겨준다.
export const StoryForm = ({
  form,
  thumbnail,
  ...props
}: {
  form: StoryFormApi;
  thumbnail?: React.ReactNode;
} & React.FormHTMLAttributes<HTMLFormElement>) => {
  const ref = React.useRef<HTMLTextAreaElement>(null);

  return (
    <form className={styles.form} {...props}>
      {thumbnail}
      <form.Field name="title">
        {(field) => (
          <label htmlFor={field.name}>
            <Input
              placeholder="Title"
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </label>
        )}
      </form.Field>
      <form.Field name="content">
        {(field) => (
          <label htmlFor={field.name}>
            <MarkdownHelper
              textareaRef={ref}
              onChangeTextarea={field.handleChange}
            />
            <Textarea
              ref={ref}
              rows={15}
              placeholder="Tell your story..."
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              onKeyDown={(event) =>
                handleMarkdownEnter(event, field.handleChange)
              }
            />
          </label>
        )}
      </form.Field>
    </form>
  );
};
