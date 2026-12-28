import { TableOfContents } from '@sehee-design/react';
import React from 'react';
import { extractHeadings } from '../lib/extract-headings';
import * as styles from './md-toc.css';

type MarkdownTocProps = {
  content: string;
};

const MAX_DEPTH = 3;
const HEADER_OFFSET = 80;

export const MarkdownToc = ({ content }: MarkdownTocProps) => {
  const items = React.useMemo(
    () =>
      extractHeadings(content).map(({ id, text, level }) => ({
        id,
        label: text,
        depth: Math.min(level, MAX_DEPTH) as 1 | 2 | 3,
      })),
    [content],
  );

  if (items.length === 0) return null;

  return (
    <TableOfContents
      items={items}
      offset={HEADER_OFFSET}
      className={styles.toc}
    />
  );
};
