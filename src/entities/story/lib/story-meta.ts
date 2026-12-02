import type { MetaDescriptor } from 'react-router';
import { PATHS, SITE_NAME } from '~/shared/constants';
import { createPageMeta } from '~/shared/lib';
import type { Story } from '../model/entity';

type StoryMeta = {
  story: Story;
  origin: string;
};

export const createStoryMeta = ({
  story,
  origin,
}: StoryMeta): MetaDescriptor[] => {
  const url = `${origin}${PATHS.STORY.DETAIL(story.id)}`;
  const author = story.userProfiles?.username;
  const description =
    story.summary.trim() ||
    (author ? `${author}의 개발 이야기` : '개발 이야기');
  const image = story.thumbnailUrl
    ? new URL(story.thumbnailUrl, origin).href
    : null;

  return [
    ...createPageMeta({ title: story.title, description }),
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'article' },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:locale', content: 'ko_KR' },
    { property: 'og:title', content: story.title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    ...(image ? [{ property: 'og:image', content: image }] : []),
    {
      name: 'twitter:card',
      content: image ? 'summary_large_image' : 'summary',
    },
    {
      property: 'article:published_time',
      content: story.createdAt.toISOString(),
    },
    {
      property: 'article:modified_time',
      content: story.updatedAt.toISOString(),
    },
    ...(author
      ? [
          {
            property: 'article:author',
            content: `${origin}${PATHS.USERS.DETAIL(author)}`,
          },
        ]
      : []),
  ];
};
