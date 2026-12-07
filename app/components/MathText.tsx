'use client';

import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * Renders text containing $$...$$, $...$, or \(...\) LaTeX math segments cleanly via KaTeX.
 */
export function MathText({ text, className = '' }: { text: string; className?: string }) {
  const html = useMemo(() => {
    if (!text) return '';

    const escapeHtml = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    // Match $$...$$, \[...\], \(...\), or $...$
    const pattern = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$)/g;
    let out = '';
    let lastIdx = 0;

    for (const match of text.matchAll(pattern)) {
      const idx = match.index ?? 0;
      if (idx > lastIdx) {
        out += escapeHtml(text.slice(lastIdx, idx));
      }

      const rawToken = match[0];
      let expr = rawToken;
      let displayMode = false;

      if (rawToken.startsWith('$$') && rawToken.endsWith('$$')) {
        expr = rawToken.slice(2, -2);
        displayMode = false; // inline flow in JEE/NEET question text
      } else if (rawToken.startsWith('\\[') && rawToken.endsWith('\\]')) {
        expr = rawToken.slice(2, -2);
        displayMode = true;
      } else if (rawToken.startsWith('\\(') && rawToken.endsWith('\\)')) {
        expr = rawToken.slice(2, -2);
      } else if (rawToken.startsWith('$') && rawToken.endsWith('$')) {
        expr = rawToken.slice(1, -1);
      }

      try {
        out += katex.renderToString(expr.trim(), {
          throwOnError: false,
          displayMode,
          strict: false,
        });
      } catch {
        out += escapeHtml(rawToken);
      }

      lastIdx = idx + rawToken.length;
    }

    if (lastIdx < text.length) {
      out += escapeHtml(text.slice(lastIdx));
    }

    return out;
  }, [text]);

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
