"use client";

import katex from "katex";
import { useMemo } from "react";
import "katex/dist/katex.min.css";

const MATH_RE = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

interface RichContentProps {
  html: string;
  className?: string;
}

/**
 * Renders a dataset HTML fragment with KaTeX math.
 *
 * The whole fragment is processed as one HTML string (rather than splitting
 * it into per-token elements) so <p>, <table> and <img> markup stays intact
 * even when $...$ math appears inside table cells or paragraphs.
 *
 * `$$...$$` is only treated as a centred display equation when it stands
 * alone in a paragraph (or is a \begin{...} environment); everywhere else it
 * is rendered inline, because the dataset uses $$ mid-sentence thousands of
 * times (e.g. "200 $$\mu$$F") where a display block would break the sentence.
 */
export function RichContent({ html, className = "" }: RichContentProps) {
  const processed = useMemo(() => {
    const withMath = html.replace(
      MATH_RE,
      (match, displayExpr: string | undefined, inlineExpr: string | undefined, offset: number, whole: string) => {
        const isDoubleDollar = displayExpr !== undefined;
        const expression = (displayExpr ?? inlineExpr ?? "").trim();

        const before = whole.slice(Math.max(0, offset - 48), offset);
        const after = whole.slice(offset + match.length, offset + match.length + 48);
        const soleInParagraph =
          /<p>\s*$/.test(before) && /^\s*<\/p>/.test(after);
        const isBlock =
          isDoubleDollar &&
          (soleInParagraph || /\\begin\{/.test(expression));

        let rendered: string;
        try {
          rendered = katex.renderToString(expression, {
            displayMode: isBlock,
            throwOnError: false,
            strict: "ignore",
            trust: false,
          });
        } catch {
          return escapeHtml(match);
        }

        return isBlock
          ? `<span class="math-display">${rendered}</span>`
          : `<span class="math-inline">${rendered}</span>`;
      },
    );

    // Let wide match-the-list tables scroll horizontally on small screens
    // instead of crushing or overflowing the question column.
    return withMath
      .replace(/<table(\s[^>]*)?>/gi, '<div class="rich-table-wrap"><table$1>')
      .replace(/<\/table\s*>/gi, "</table></div>");
  }, [html]);

  return (
    <div
      className={`rich-content leading-7 text-zinc-800 dark:text-zinc-100 ${className}`}
      dangerouslySetInnerHTML={{ __html: processed }}
    />
  );
}
