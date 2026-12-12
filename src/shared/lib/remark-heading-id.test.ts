import type { Heading, Root } from 'mdast';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { describe, expect, it } from 'vitest';

import { extractHeadings, type MarkdownHeading } from './extract-headings';
import { remarkHeadingId } from './remark-heading-id';

const getHeadingIds = (content: string, headings: MarkdownHeading[]) => {
  const processor = unified().use(remarkParse).use(remarkHeadingId(headings));
  const tree = processor.runSync(processor.parse(content)) as Root;

  const ids: unknown[] = [];

  visit(tree, 'heading', (node: Heading) => {
    ids.push(node.data?.hProperties?.id);
  });

  return ids;
};

describe('remarkHeadingId', () => {
  it('heading 순서대로 hProperties.id를 붙인다', () => {
    const content = '# Intro\n\n## Intro\n\n### Detail';

    expect(getHeadingIds(content, extractHeadings(content))).toEqual([
      'intro',
      'intro-1',
      'detail',
    ]);
  });

  it('빈 heading은 건너뛰고 다음 heading에 id를 붙인다', () => {
    const content = '## 첫째\n\n##\n\n## 둘째';

    expect(getHeadingIds(content, extractHeadings(content))).toEqual([
      '첫째',
      undefined,
      '둘째',
    ]);
  });

  it('headings 목록보다 heading이 많으면 남는 heading은 건드리지 않는다', () => {
    const content = '# A\n\n# B';

    expect(
      getHeadingIds(content, [{ id: 'first', text: 'A', level: 1 }]),
    ).toEqual(['first', undefined]);
  });
});
