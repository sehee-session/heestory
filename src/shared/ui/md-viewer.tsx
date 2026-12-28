import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import { extractHeadings } from '../lib/extract-headings';
import { remarkHeadingId } from '../lib/remark-heading-id';
import { Button, Table, toast } from '@sehee-design/react';
import { Icon } from './icon';
import * as styles from './md-viewer.css';

type MarkdownViewerProps = {
  content: string;
};

type MarkdownImageProps = React.ComponentProps<'img'> & {
  node?: unknown;
};

type MarkdownPreProps = React.ComponentProps<'pre'> & {
  node?: unknown;
};

type MarkdownElementProps<T extends keyof React.JSX.IntrinsicElements> =
  React.ComponentProps<T> & {
    node?: unknown;
  };

type MarkdownTableProps = React.ComponentProps<'table'> & {
  node?: unknown;
};

type MarkdownLinkProps = React.ComponentProps<'a'> & {
  node?: unknown;
};

const EXTERNAL_HREF_PATTERN = /^https?:\/\//i;

const getTextContent = (node: React.ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getTextContent).join('');
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return getTextContent(node.props.children);
  }

  return '';
};

const MarkdownCodeBlock = ({
  children,
  node: _node,
  ...props
}: MarkdownPreProps) => {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;

    const timer = setTimeout(() => {
      setCopied(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [copied]);

  const code = getTextContent(children);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('성공적으로 복사되었습니다.');
    } catch {
      setCopied(false);
      toast.error('복사에 실패했습니다.');
    }
  };

  return (
    <div className={styles.codeBlock}>
      <Button
        variant="secondary"
        size="sm"
        className={styles.copyButton}
        onClick={handleCopy}
      >
        {copied ? <Icon icon="copySuccess" /> : <Icon icon="copy" />}
      </Button>
      <pre {...props}>{children}</pre>
    </div>
  );
};

const MarkdownTable = ({ node: _node, ...props }: MarkdownTableProps) => (
  <Table.Root {...props} />
);

const TABLE_COMPONENTS = {
  table: MarkdownTable,
  thead: ({ node: _node, ...props }: MarkdownElementProps<'thead'>) => (
    <Table.Header {...props} />
  ),
  tbody: ({ node: _node, ...props }: MarkdownElementProps<'tbody'>) => (
    <Table.Body {...props} />
  ),
  tr: ({ node: _node, ...props }: MarkdownElementProps<'tr'>) => (
    <Table.Row {...props} />
  ),
  th: ({ node: _node, ...props }: MarkdownElementProps<'th'>) => (
    <Table.Head {...props} />
  ),
  td: ({ node: _node, ...props }: MarkdownElementProps<'td'>) => (
    <Table.Cell {...props} />
  ),
};

const MarkdownLink = ({
  children,
  href,
  node: _node,
  ...props
}: MarkdownLinkProps) => {
  const isExternal = EXTERNAL_HREF_PATTERN.test(href ?? '');

  return (
    <a
      {...props}
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
    >
      {children}
    </a>
  );
};

const MarkdownImage = ({ node: _node, ...props }: MarkdownImageProps) => (
  <img {...props} loading="lazy" />
);

const REMARK_REHYPE_OPTIONS: React.ComponentProps<
  typeof ReactMarkdown
>['remarkRehypeOptions'] = {
  footnoteLabel: '각주',
  footnoteBackLabel: (referenceIndex, rereferenceIndex) =>
    `본문의 각주 ${referenceIndex + 1}${rereferenceIndex > 1 ? `-${rereferenceIndex}` : ''} 위치로 돌아가기`,
};

export const MarkdownViewer = ({ content }: MarkdownViewerProps) => {
  const headings = React.useMemo(() => extractHeadings(content), [content]);

  const headingPlugin = React.useMemo(
    () => remarkHeadingId(headings),
    [headings],
  );

  const remarkPlugins = React.useMemo(
    () => [remarkGfm, headingPlugin],
    [headingPlugin],
  );

  return (
    <article className={styles.root}>
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={[rehypeHighlight]}
        remarkRehypeOptions={REMARK_REHYPE_OPTIONS}
        components={{
          pre: MarkdownCodeBlock,
          ...TABLE_COMPONENTS,
          img: MarkdownImage,
          a: MarkdownLink,
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
};
