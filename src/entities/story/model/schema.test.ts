import { describe, expect, it } from 'vitest';

import {
  STORY_CONTENT_MAX_LENGTH,
  STORY_TITLE_MAX_LENGTH,
  createStorySchema,
} from './create-story-schema';
import { storyQueryKeys } from './query-keys';
import { updateStorySchema } from './update-story-schema';

const uuid = '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f';
const otherUuid = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

describe('createStorySchema', () => {
  it('title과 content가 있으면 통과한다', () => {
    expect(createStorySchema.parse({ title: 't', content: 'c' })).toEqual({
      title: 't',
      content: 'c',
    });
  });

  it.each([
    [{ title: '', content: 'c' }, 'title'],
    [{ title: 't', content: '' }, 'content'],
    [{ title: 't' }, 'content'],
  ])('%j 는 %s 에서 실패한다', (input, path) => {
    const result = createStorySchema.safeParse(input);

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([path]);
  });
});

describe('updateStorySchema', () => {
  const valid = { id: uuid, title: 't', content: 'c', userKey: otherUuid };

  it('id, userKey가 uuid이고 내용이 있으면 통과한다', () => {
    expect(updateStorySchema.parse(valid)).toEqual(valid);
  });

  it.each(['id', 'userKey'] as const)('%s 가 uuid가 아니면 실패한다', (key) => {
    const result = updateStorySchema.safeParse({ ...valid, [key]: 'abc' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual([key]);
  });

  it('빈 title은 실패한다', () => {
    expect(updateStorySchema.safeParse({ ...valid, title: '' }).success).toBe(
      false,
    );
  });
});

describe('제목과 본문의 최대 길이', () => {
  const create = { title: 't', content: 'c' };
  const update = { id: uuid, title: 't', content: 'c', userKey: otherUuid };

  it.each([
    ['생성', createStorySchema, create],
    ['수정', updateStorySchema, update],
  ] as const)('%s: 최대 길이까지만 통과한다', (_, schema, base) => {
    const longest = {
      ...base,
      title: 'a'.repeat(STORY_TITLE_MAX_LENGTH),
      content: 'a'.repeat(STORY_CONTENT_MAX_LENGTH),
    };

    expect(schema.safeParse(longest).success).toBe(true);
    expect(
      schema.safeParse({ ...longest, title: `${longest.title}a` }).success,
    ).toBe(false);
    expect(
      schema.safeParse({ ...longest, content: `${longest.content}a` }).success,
    ).toBe(false);
  });
});

describe('thumbnailUrl', () => {
  const thumbnailUrl = `/images/${uuid}/${otherUuid}.png`;
  const create = { title: 't', content: 'c' };
  const update = { id: uuid, title: 't', content: 'c', userKey: otherUuid };

  it.each([
    ['생성', createStorySchema, create],
    ['수정', updateStorySchema, update],
  ] as const)(
    '%s: 업로드 주소, null, 생략 모두 통과한다',
    (_, schema, base) => {
      expect(schema.parse({ ...base, thumbnailUrl })).toMatchObject({
        thumbnailUrl,
      });
      expect(schema.parse({ ...base, thumbnailUrl: null })).toMatchObject({
        thumbnailUrl: null,
      });
      expect(schema.parse(base)).not.toHaveProperty('thumbnailUrl');
    },
  );

  it.each([
    ['다른 사이트 주소', 'https://evil.test/a.png'],
    ['프로토콜 없는 외부 주소', '//evil.test/images/a.png'],
    ['javascript 주소', 'javascript:alert(1)'],
    ['경로 이동', `/images/../${otherUuid}.png`],
    ['uuid가 아닌 파일 이름', `/images/${uuid}/photo.png`],
    ['허용하지 않는 확장자', `/images/${uuid}/${otherUuid}.svg`],
    ['쿼리 붙은 주소', `/images/${uuid}/${otherUuid}.png?x=1`],
    ['빈 문자열', ''],
  ])('%s 는 실패한다', (_, value) => {
    for (const [schema, base] of [
      [createStorySchema, create],
      [updateStorySchema, update],
    ] as const) {
      const result = schema.safeParse({ ...base, thumbnailUrl: value });

      expect(result.success).toBe(false);
      expect(result.error?.issues[0].path).toEqual(['thumbnailUrl']);
    }
  });
});

describe('storyQueryKeys', () => {
  it('목록 키는 userKey로 구분된다', () => {
    expect(storyQueryKeys.all).toEqual(['stories']);
    expect(storyQueryKeys.lists()).toEqual(['stories', 'list', undefined]);
    expect(storyQueryKeys.lists('u1')).toEqual(['stories', 'list', 'u1']);
  });
});
