import React, { useMemo } from 'react';
import { parseMarkdownAndHtml } from '../../lib/editorialContent';

interface ArticleContentRendererProps {
  content: string;
  className?: string;
}

/**
 * Editorial Article Content Renderer
 * 
 * Guarantees a professional Nigerian educational newsroom reading experience:
 * - Regular/normal readable font weight for all body paragraphs
 * - Distinct, balanced headings with clear typographic hierarchy
 * - Clean bold text only on designated emphasis words (no raw ** asterisks)
 * - Clickable, secure external links
 * - Nicely formatted bullet/numbered lists and advisory callout boxes
 */
export const ArticleContentRenderer: React.FC<ArticleContentRendererProps> = ({
  content,
  className = '',
}) => {
  const renderedHtml = useMemo(() => {
    return parseMarkdownAndHtml(content);
  }, [content]);

  return (
    <article
      className={`article-content-body text-slate-700 font-normal leading-relaxed text-base sm:text-[17px] ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
};
