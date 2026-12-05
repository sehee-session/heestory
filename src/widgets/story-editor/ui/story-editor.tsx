import React from 'react';
import { type Series, SeriesSelect } from '~/entities/series';
import { StoryDetail, type StoryFormApi } from '~/entities/story';
import { ThumbnailPicker } from '~/features/upload-image';
import { handleMarkdownEnter } from '~/shared/lib';
import { Input, MarkdownHelper, Textarea, VisuallyHidden } from '~/shared/ui';
import * as styles from './story-editor.css';

type StoryEditorProps = {
  form: StoryFormApi;
  preview: boolean;
  series: Pick<Series, 'id' | 'title'>[];
  summary?: string;
  createdAt?: Date;
};

const preventNativeSubmit = (event: React.FormEvent<HTMLFormElement>) =>
  event.preventDefault();

export const StoryEditor = ({
  form,
  preview,
  series,
  summary = '',
  createdAt,
}: StoryEditorProps) => {
  const ref = React.useRef<HTMLTextAreaElement>(null);

  if (preview) {
    const { title, content, thumbnailUrl } = form.state.values;

    return (
      <StoryDetail
        summary={summary}
        thumbnailUrl={thumbnailUrl}
        title={title}
        createdAt={createdAt ?? new Date()}
        content={content}
      />
    );
  }

  return (
    <form className={styles.form} onSubmit={preventNativeSubmit}>
      <form.Field name="thumbnailUrl">
        {(field) => (
          <ThumbnailPicker
            value={field.state.value}
            onChange={field.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="title">
        {(field) => (
          <label htmlFor={field.name}>
            <VisuallyHidden>제목</VisuallyHidden>
            <Input
              placeholder="제목"
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </label>
        )}
      </form.Field>
      <form.Field name="seriesId">
        {(field) => (
          <SeriesSelect
            series={series}
            value={field.state.value}
            onChange={field.handleChange}
          />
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
              placeholder="이야기를 들려주세요"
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
