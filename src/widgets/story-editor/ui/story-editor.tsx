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
  // 고를 수 있는 내 시리즈 목록
  series: Pick<Series, 'id' | 'title'>[];
  // 미리보기에만 쓴다. 수정 화면은 기존 글의 값을 넘긴다
  summary?: string;
  createdAt?: Date;
};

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
    <form
      className={styles.form}
      // 제목에서 Enter를 누르면 브라우저가 폼을 제출해 새로고침되므로 막는다.
      // 저장은 헤더의 저장 버튼으로만 한다
      onSubmit={(event) => event.preventDefault()}
    >
      <form.Field name="thumbnailUrl">
        {(field) => (
          <ThumbnailPicker
            value={field.state.value}
            onChange={field.handleChange}
          />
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
