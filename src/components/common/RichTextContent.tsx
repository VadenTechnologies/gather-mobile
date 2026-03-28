/**
 * Rich Text Content Component
 * Renders HTML content from rich text editor with proper styling
 */

import { Box } from '@chakra-ui/react';

interface RichTextContentProps {
  html: string;
  /** Whether to truncate with line clamp (for feed previews) */
  truncate?: boolean;
  /** Number of lines to show when truncated (default: 4) */
  maxLines?: number;
  /** Font size */
  fontSize?: string;
  /** Line height */
  lineHeight?: string;
  /** Text color */
  color?: string;
  /** Additional className */
  className?: string;
}

export default function RichTextContent({
  html,
  truncate = false,
  maxLines = 4,
  fontSize = 'md',
  lineHeight = '1.8',
  color = '#c4b8aa',
  className,
}: RichTextContentProps) {
  return (
    <Box
      color={color}
      fontSize={fontSize}
      lineHeight={lineHeight}
      className={className}
      css={{
        // Truncation styles when enabled
        ...(truncate && {
          display: '-webkit-box',
          WebkitLineClamp: maxLines,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }),
        // Rich text element styles
        '& p': { marginBottom: '0.75em' },
        '& p:last-child': { marginBottom: 0 },
        '& h1, & h2, & h3': { 
          color: '#f5f0eb', 
          fontWeight: 600, 
          marginBottom: '0.5em', 
          marginTop: '0.75em' 
        },
        '& h1:first-child, & h2:first-child, & h3:first-child': { marginTop: 0 },
        '& h1': { fontSize: '1.4em' },
        '& h2': { fontSize: '1.25em' },
        '& h3': { fontSize: '1.1em' },
        '& ul, & ol': { paddingLeft: '1.5em', marginBottom: '0.75em' },
        '& li': { marginBottom: '0.35em' },
        '& strong, & b': { fontWeight: 600, color: '#f5f0eb' },
        '& em, & i': { fontStyle: 'italic' },
        '& a': { 
          color: 'var(--church-primary)', 
          textDecoration: 'underline',
          transition: 'opacity 0.2s',
        },
        '& a:hover': { opacity: 0.8 },
        '& blockquote': {
          borderLeft: '3px solid var(--church-primary)',
          paddingLeft: '1em',
          marginLeft: 0,
          marginBottom: '0.75em',
          fontStyle: 'italic',
          opacity: 0.9,
        },
        '& br': { display: 'block', content: '""', marginTop: '0.25em' },
        '& div': { marginBottom: '0.5em' },
        '& div:last-child': { marginBottom: 0 },
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

