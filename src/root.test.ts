import { describe, expect, it } from 'vitest';

import { links } from '~/root';

describe('root links', () => {
  it('한글과 영문이 함께 든 Pretendard 폰트를 불러온다', () => {
    const descriptors = links();

    expect(descriptors).toContainEqual(
      expect.objectContaining({
        rel: 'stylesheet',
        href: expect.stringContaining('pretendardvariable-dynamic-subset'),
      }),
    );
  });

  it('한글이 없는 Inter(Google Fonts)는 더 이상 불러오지 않는다', () => {
    const hrefs = links().map((descriptor) =>
      'href' in descriptor ? descriptor.href : undefined,
    );

    expect(hrefs.some((href) => href?.includes('fonts.googleapis.com'))).toBe(
      false,
    );
  });
});
