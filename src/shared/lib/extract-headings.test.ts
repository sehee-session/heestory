import { describe, expect, it } from 'vitest';

import { extractHeadings } from './extract-headings';

describe('extractHeadings', () => {
  it('마크다운에서 heading의 텍스트와 레벨을 추출한다', () => {
    const content = '# Title\n\nbody\n\n## Sub Title\n\n### Deep';

    expect(extractHeadings(content)).toEqual([
      { id: 'title', text: 'Title', level: 1 },
      { id: 'sub-title', text: 'Sub Title', level: 2 },
      { id: 'deep', text: 'Deep', level: 3 },
    ]);
  });

  it('인라인 서식은 텍스트만 남기고 특수문자는 slug에서 제거한다', () => {
    const content = '## **Hello**, `World`!';

    expect(extractHeadings(content)).toEqual([
      { id: 'hello-world', text: 'Hello, World!', level: 2 },
    ]);
  });

  it('한글 heading도 slug로 만든다', () => {
    expect(extractHeadings('# 안녕 하세요')).toEqual([
      { id: '안녕-하세요', text: '안녕 하세요', level: 1 },
    ]);
  });

  it('같은 slug가 반복되면 숫자 접미사를 붙인다', () => {
    const content = '# Intro\n\n# Intro\n\n# Intro';

    expect(extractHeadings(content).map(({ id }) => id)).toEqual([
      'intro',
      'intro-1',
      'intro-2',
    ]);
  });

  it('slug가 비면 section을 쓴다', () => {
    expect(extractHeadings('# !!!')).toEqual([
      { id: 'section', text: '!!!', level: 1 },
    ]);
  });

  it('이미지 heading은 alt 텍스트를 쓰고, 빈 heading은 건너뛴다', () => {
    const content = '# ![logo](/logo.png)\n\n#\n\n## Next';

    expect(extractHeadings(content)).toEqual([
      { id: 'logo', text: 'logo', level: 1 },
      { id: 'next', text: 'Next', level: 2 },
    ]);
  });

  it('코드 블록 안의 # 은 heading으로 보지 않는다', () => {
    const content = '```\n# not heading\n```\n\n# Real';

    expect(extractHeadings(content)).toEqual([
      { id: 'real', text: 'Real', level: 1 },
    ]);
  });
});
