import { describe, expect, it } from 'vitest';

import { createStorySchema } from './create-story-schema';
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

describe('storyQueryKeys', () => {
  it('목록 키는 userKey로 구분된다', () => {
    expect(storyQueryKeys.all).toEqual(['stories']);
    expect(storyQueryKeys.lists()).toEqual(['stories', 'list', undefined]);
    expect(storyQueryKeys.lists('u1')).toEqual(['stories', 'list', 'u1']);
  });
});
