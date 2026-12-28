import {
  Input,
  Textarea,
  VisuallyHidden,
  HStack,
  VStack,
} from '@sehee-design/react';
import React from 'react';
import { type Series, SeriesSelect } from '~/entities/series';
import { STORY_TITLE_MAX_LENGTH, type StoryFormApi } from '~/entities/story';
import {
  ImageButton,
  ThumbnailPicker,
  useImageInsert,
} from '~/features/upload-image';
import { handleMarkdownEnter, handleMarkdownWrap } from '~/shared/lib';
import { MarkdownHelper } from '~/shared/ui';
import * as styles from './story-editor.css';

type StoryEditorProps = {
  form: StoryFormApi;
  series: Pick<Series, 'id' | 'title'>[];
};

const preventNativeSubmit = (event: React.FormEvent<HTMLFormElement>) =>
  event.preventDefault();

export const StoryEditor = ({ form, series }: StoryEditorProps) => {
  const ref = React.useRef<HTMLTextAreaElement>(null);
  const { insertImages, textareaHandlers } = useImageInsert({
    textareaRef: ref,
    onChange: (value) => form.setFieldValue('content', value),
  });

  return (
    <VStack
      as="form"
      gap="md"
      className={styles.form}
      onSubmit={preventNativeSubmit}
    >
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
              variant="underline"
              size="lg"
              className={styles.title}
              placeholder="제목"
              id={field.name}
              name={field.name}
              maxLength={STORY_TITLE_MAX_LENGTH}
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
            <HStack align="start">
              <div className={styles.helper}>
                <MarkdownHelper
                  textareaRef={ref}
                  onChangeTextarea={field.handleChange}
                />
              </div>
              <div className={styles.image}>
                <ImageButton onSelect={(file) => insertImages([file])} />
              </div>
            </HStack>
            <Textarea
              variant="underline"
              size="lg"
              ref={ref}
              rows={15}
              placeholder="이야기를 들려주세요"
              aria-label="본문"
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              onKeyDown={(event) => {
                handleMarkdownWrap(event, field.handleChange);
                handleMarkdownEnter(event, field.handleChange);
              }}
              {...textareaHandlers}
            />
          </div>
        )}
      </form.Field>
    </VStack>
  );
};
