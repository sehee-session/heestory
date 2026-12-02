import React from 'react';
import { handleMarkdownEnter } from '~/shared/lib';
import { Input, MarkdownHelper, Textarea, VisuallyHidden } from '~/shared/ui';
import type { StoryFormApi } from '../model/story-form';
import * as styles from './story-form.css';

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
            <VisuallyHidden>제목</VisuallyHidden>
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
          <div>
            <MarkdownHelper
              textareaRef={ref}
              onChangeTextarea={field.handleChange}
            />
            <Textarea
              ref={ref}
              rows={15}
              placeholder="Tell your story..."
              aria-label="본문"
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              onKeyDown={(event) =>
                handleMarkdownEnter(event, field.handleChange)
              }
            />
          </div>
        )}
      </form.Field>
    </form>
  );
};
