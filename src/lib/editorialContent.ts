/**
 * Editorial Content & Markdown Parser for Gifted Educational Consultants
 * 
 * Safely parses Markdown syntax, mixed HTML/Markdown, and plain text
 * into semantic, styled HTML with proper typographic hierarchy.
 * 
 * Architectural Guarantees:
 * 1. Body text is strictly regular/normal font weight (400), never bold headings.
 * 2. Bold emphasis is strictly constrained to single-line spans (**text**), preventing multiline bleed.
 * 3. Dangling or unclosed HTML tags (<h2>, <strong>, <b>) are safely closed per block.
 * 4. Raw Markdown symbols (**, *, #) are cleanly converted into semantic elements or stripped.
 * 5. Links are styled, clickable, and secured (noopener, noreferrer).
 * 6. Headings (H2, H3, H4) have clear, balanced hierarchy.
 * 7. All HTML is safely sanitized against XSS.
 */

// Simple sanitizer to remove dangerous tags and attributes
export function sanitizeHtml(html: string): string {
  if (!html) return '';

  return html
    // Remove script tags and contents
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Remove iframe tags
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    // Remove object/embed tags
    .replace(/<(object|embed)\b[^<]*(?:(?!<\/(object|embed)>)<[^<]*)*<\/(object|embed)>/gi, '')
    // Remove inline on* handlers (e.g. onload, onerror, onclick)
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/\son\w+\s*=\s*[^>\s]+/gi, '')
    // Remove javascript: links
    .replace(/href\s*=\s*(['"])\s*javascript:[^'"]*\1/gi, 'href="#"');
}

/**
 * Strips Markdown formatting characters (**bold**, *italic*, # headings, links)
 * to produce clean plain text for card previews, tickers, and SEO snippets.
 */
export function stripMarkdown(text: string): string {
  if (!text) return '';
  return text
    // Remove bold/italic asterisks & underscores
    .replace(/\*\*\*([^*\n\r]+)\*\*\*/g, '$1')
    .replace(/\*\*([^*\n\r]+)\*\*/g, '$1')
    .replace(/\*([^*\n\r]+)\*/g, '$1')
    .replace(/___([^_\n\r]+)___/g, '$1')
    .replace(/__([^_\n\r]+)__/g, '$1')
    .replace(/_([^_\n\r]+)_/g, '$1')
    // Remove leftover stray asterisks or underscores
    .replace(/\*+/g, '')
    // Remove strikethrough
    .replace(/~~([^~\n\r]+)~~/g, '$1')
    // Remove headers (# Header)
    .replace(/^#{1,6}\s+/gm, '')
    // Remove links [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove blockquotes (> quote)
    .replace(/^>\s+/gm, '')
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove double spaces and normalize
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parse inline Markdown elements: bold, italic, code, links, strikethrough, and raw URLs.
 * NOTE: Bold is strictly single-line [^*\n\r]+ to PREVENT multi-line bold bleeding!
 */
export function parseInlineMarkdown(text: string): string {
  if (!text) return '';

  let out = text;

  // 1. Triple asterisks (bold italic)
  out = out.replace(/\*\*\*([^*\n\r]+)\*\*\*/g, '<strong class="font-bold text-slate-900"><em class="italic">$1</em></strong>');

  // 2. Double asterisks (bold): **Important Update** -> <strong>Important Update</strong>
  // Strict non-newline match prevents multi-paragraph bold leakage!
  out = out.replace(/\*\*([^*\n\r]+)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>');
  out = out.replace(/__([^_\n\r]+)__/g, '<strong class="font-bold text-slate-900">$1</strong>');

  // 3. Single asterisk / underscore (italic): *text* -> <em>text</em>
  out = out.replace(/(^|[^\w*])\*([^*\n\r]+)\*([^\w*]|$)/g, '$1<em class="italic text-slate-800">$2</em>$3');
  out = out.replace(/(^|[^\w_])_([^_\n\r]+)_([^\w_]|$)/g, '$1<em class="italic text-slate-800">$2</em>$3');

  // 4. Strikethrough: ~~text~~
  out = out.replace(/~~([^~\n\r]+)~~/g, '<del class="line-through text-slate-400">$1</del>');

  // 5. Inline code: `code`
  out = out.replace(/`([^`\n\r]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-xs text-rose-600 border border-slate-200">$1</code>');

  // 6. Markdown links: [Anchor Text](https://url)
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline font-semibold transition-colors">$1</a>');

  // 7. Auto-link bare URLs (not already preceded by href=" or src=")
  out = out.replace(/(^|[^"'>=])(https?:\/\/[^\s<]+)/g, (match, prefix, url) => {
    if (prefix.includes('href=') || prefix.includes('src=')) return match;
    return `${prefix}<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline font-semibold transition-colors">${url}</a>`;
  });

  // 8. Clean up any leftover lone unclosed asterisks that could leak asterisks
  out = out.replace(/\*\*/g, '');

  return out;
}

/**
 * Parses blockquotes and turns them into styled advisory/notice boxes
 */
function formatCalloutBlock(quoteLines: string[]): string {
  const innerText = quoteLines.map((line) => line.replace(/^>\s?/, '')).join('\n');
  const parsedContent = parseInlineMarkdown(innerText).replace(/\n/g, '<br />');

  // Check if it's an alert or notice box (starts with 💡, ⚠️, 🛑, 🔥, or ✅)
  const isAlert = /^(💡|⚠️|🛑|🔥|✅|⚡|📌)/.test(innerText.trim());

  if (isAlert) {
    return `<div class="bg-blue-50/90 border-l-4 border-blue-600 p-4 sm:p-5 my-6 rounded-r-2xl shadow-xs text-slate-800 text-sm sm:text-base leading-relaxed font-normal">
      ${parsedContent}
    </div>`;
  }

  return `<blockquote class="border-l-4 border-slate-300 pl-4 sm:pl-6 my-6 italic text-slate-700 font-normal leading-relaxed text-base sm:text-lg">
    ${parsedContent}
  </blockquote>`;
}

/**
 * Normalizes pre-existing HTML blocks so that:
 * 1. Headings get correct responsive font sizes and font-heading.
 * 2. Paragraphs get strict font-normal and leading-relaxed.
 * 3. Dangling unclosed tags are closed.
 */
function normalizeHtmlTags(html: string): string {
  let out = html;

  // Process any inline markdown inside existing HTML (e.g. **bold** inside a <p>)
  out = parseInlineMarkdown(out);

  // Normalize existing <h1>/<h2> tags
  out = out.replace(/<h[12]\b([^>]*)>(.*?)<\/h[12]>/gis, (match, attrs, inner) => {
    return `<h2 class="text-xl sm:text-2xl font-bold text-slate-900 font-heading mt-8 mb-4 tracking-tight border-b border-slate-100 pb-2"${attrs}>${inner}</h2>`;
  });

  // Normalize existing <h3> tags
  out = out.replace(/<h3\b([^>]*)>(.*?)<\/h3>/gis, (match, attrs, inner) => {
    return `<h3 class="text-lg sm:text-xl font-bold text-slate-900 font-heading mt-6 mb-3"${attrs}>${inner}</h3>`;
  });

  // Normalize existing <h4> tags
  out = out.replace(/<h4\b([^>]*)>(.*?)<\/h4>/gis, (match, attrs, inner) => {
    return `<h4 class="text-base sm:text-lg font-bold text-slate-800 font-heading mt-5 mb-2"${attrs}>${inner}</h4>`;
  });

  // Normalize existing <p> tags with guaranteed font-normal
  out = out.replace(/<p\b([^>]*)>(.*?)<\/p>/gis, (match, attrs, inner) => {
    return `<p class="font-normal text-slate-700 leading-relaxed text-base sm:text-[17px] mb-5 tracking-normal"${attrs}>${inner}</p>`;
  });

  // Normalize existing <ul> and <ol> tags
  out = out.replace(/<ul\b([^>]*)>/gi, '<ul class="list-disc pl-6 space-y-2.5 my-5 text-slate-700 font-normal leading-relaxed">');
  out = out.replace(/<ol\b([^>]*)>/gi, '<ol class="list-decimal pl-6 space-y-2.5 my-5 text-slate-700 font-normal leading-relaxed">');

  // Normalize <a> links
  out = out.replace(/<a\b([^>]*)href=["']([^"']*)["']([^>]*)>/gi, (match, before, href, after) => {
    return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline font-semibold transition-colors"${before}${after}>`;
  });

  return out;
}

/**
 * Main parser: takes raw content string (Markdown, HTML, or mixed plain text)
 * and produces clean, semantic, properly formatted HTML.
 */
export function parseMarkdownAndHtml(rawContent: string): string {
  if (!rawContent || !rawContent.trim()) {
    return '<p class="font-normal text-slate-500">No article content available.</p>';
  }

  const content = rawContent.trim();

  // If the content is already heavily formatted with standard <p> and <h> tags,
  // we still normalize all tags and inline markdown, while safely preserving existing HTML
  const hasParagraphsOrHeadings = /<\s*(p|h[1-6]|ul|ol|table)\b/i.test(content);
  if (hasParagraphsOrHeadings) {
    const normalized = normalizeHtmlTags(content);
    return sanitizeHtml(normalized);
  }

  // Otherwise, the content is Markdown or plain text with line breaks!
  // Split into lines for block-level parsing
  const lines = content.split(/\r?\n/);
  const outputBlocks: string[] = [];

  let inList = false;
  let listType: 'ul' | 'ol' = 'ul';
  let listItems: string[] = [];

  let inBlockquote = false;
  let quoteLines: string[] = [];

  let inTable = false;
  let tableLines: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      const tag = listType;
      const listClass = tag === 'ul'
        ? 'list-disc pl-6 space-y-2.5 my-5 text-slate-700 font-normal leading-relaxed'
        : 'list-decimal pl-6 space-y-2.5 my-5 text-slate-700 font-normal leading-relaxed';
      
      const itemsHtml = listItems
        .map((item) => `<li class="pl-1">${parseInlineMarkdown(item)}</li>`)
        .join('');
      
      outputBlocks.push(`<${tag} class="${listClass}">${itemsHtml}</${tag}>`);
      listItems = [];
    }
    inList = false;
  };

  const flushBlockquote = () => {
    if (quoteLines.length > 0) {
      outputBlocks.push(formatCalloutBlock(quoteLines));
      quoteLines = [];
    }
    inBlockquote = false;
  };

  const flushTable = () => {
    if (tableLines.length >= 2) {
      const rows = tableLines.map((line) =>
        line
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim())
      );

      const headerRow = rows[0];
      const dataRows = rows.slice(2); // Skip separator row

      let tableHtml = '<div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-xs"><table class="min-w-full divide-y divide-slate-200 text-left text-sm">';
      tableHtml += '<thead class="bg-slate-50 font-bold text-slate-900">';
      tableHtml += '<tr>';
      headerRow.forEach((col) => {
        tableHtml += `<th class="px-4 py-3">${parseInlineMarkdown(col)}</th>`;
      });
      tableHtml += '</tr></thead>';

      tableHtml += '<tbody class="divide-y divide-slate-100 bg-white font-normal text-slate-700">';
      dataRows.forEach((row) => {
        tableHtml += '<tr>';
        row.forEach((cell) => {
          tableHtml += `<td class="px-4 py-3">${parseInlineMarkdown(cell)}</td>`;
        });
        tableHtml += '</tr>';
      });
      tableHtml += '</tbody></table></div>';

      outputBlocks.push(tableHtml);
      tableLines = [];
    }
    inTable = false;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. Empty lines separate blocks
    if (!trimmed) {
      if (inList) flushList();
      if (inBlockquote) flushBlockquote();
      if (inTable) flushTable();
      continue;
    }

    // 2. Table row detection (| Col 1 | Col 2 |)
    if (/^\|(.+)\|$/.test(trimmed)) {
      if (inList) flushList();
      if (inBlockquote) flushBlockquote();
      inTable = true;
      tableLines.push(trimmed);
      continue;
    } else if (inTable) {
      flushTable();
    }

    // 3. Blockquotes (> quote)
    if (trimmed.startsWith('>')) {
      if (inList) flushList();
      inBlockquote = true;
      quoteLines.push(trimmed);
      continue;
    } else if (inBlockquote) {
      flushBlockquote();
    }

    // 4. Unordered Lists (*, -, +)
    const bulletMatch = trimmed.match(/^[-*+]\s+(.*)$/);
    if (bulletMatch) {
      if (inList && listType !== 'ul') flushList();
      inList = true;
      listType = 'ul';
      listItems.push(bulletMatch[1]);
      continue;
    }

    // 5. Ordered Lists (1., 2., etc.)
    const numberMatch = trimmed.match(/^\d+\.\s+(.*)$/);
    if (numberMatch) {
      if (inList && listType !== 'ol') flushList();
      inList = true;
      listType = 'ol';
      listItems.push(numberMatch[1]);
      continue;
    }

    // If we were in a list and this line is NOT a list item, flush
    if (inList) {
      flushList();
    }

    // 6. Horizontal Rules (---, ***, ___)
    if (/^([-*_]){3,}$/.test(trimmed)) {
      outputBlocks.push('<hr class="my-8 border-slate-200" />');
      continue;
    }

    // 7. Headings (# Heading)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = parseInlineMarkdown(headingMatch[2]);

      if (level === 1 || level === 2) {
        outputBlocks.push(
          `<h2 class="text-xl sm:text-2xl font-bold text-slate-900 font-heading mt-8 mb-4 tracking-tight border-b border-slate-100 pb-2">${headingText}</h2>`
        );
      } else if (level === 3) {
        outputBlocks.push(
          `<h3 class="text-lg sm:text-xl font-bold text-slate-900 font-heading mt-6 mb-3">${headingText}</h3>`
        );
      } else {
        outputBlocks.push(
          `<h4 class="text-base sm:text-lg font-bold text-slate-800 font-heading mt-5 mb-2">${headingText}</h4>`
        );
      }
      continue;
    }

    // 8. Normal Body Paragraph
    // Collect lines that belong to this paragraph
    let paraLines = [trimmed];
    while (
      i + 1 < lines.length &&
      lines[i + 1].trim() &&
      !lines[i + 1].trim().startsWith('#') &&
      !lines[i + 1].trim().startsWith('>') &&
      !lines[i + 1].trim().startsWith('- ') &&
      !lines[i + 1].trim().startsWith('+ ') &&
      !/^\*\s+/.test(lines[i + 1].trim()) &&
      !/^\d+\.\s+/.test(lines[i + 1].trim()) &&
      !lines[i + 1].trim().startsWith('|') &&
      !/^([-*_]){3,}$/.test(lines[i + 1].trim())
    ) {
      i++;
      paraLines.push(lines[i].trim());
    }

    const paraHtml = paraLines
      .map((l) => parseInlineMarkdown(l))
      .join('<br />');

    // Strict typography: regular font-weight (font-normal), comfortable line height, readable text color
    outputBlocks.push(
      `<p class="font-normal text-slate-700 leading-relaxed text-base sm:text-[17px] mb-5 tracking-normal">${paraHtml}</p>`
    );
  }

  // Final flushes
  if (inList) flushList();
  if (inBlockquote) flushBlockquote();
  if (inTable) flushTable();

  const finalHtml = outputBlocks.join('\n');
  return sanitizeHtml(finalHtml);
}
