import { describe, expect, it } from 'vitest';

import { links } from '~/root';
import rootSource from './root.tsx?raw';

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

describe('root의 CSS 불러오기 순서', () => {
  it('디자인 시스템 CSS가 앱 CSS보다 먼저 오도록 shared/styles를 첫 줄에서 불러온다', () => {
    expect(rootSource.split('\n')[0]).toBe("import './shared/styles';");
  });
});
