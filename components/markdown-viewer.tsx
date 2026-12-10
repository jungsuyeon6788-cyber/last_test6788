"use client";

import React from "react";

interface MarkdownViewerProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[12px] text-[#014697]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownViewer({ content }: MarkdownViewerProps) {
  const lines = content.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  let listItems: { ordered: boolean; text: string }[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    const ordered = listItems[0].ordered;
    const Tag = ordered ? "ol" : "ul";
    elements.push(
      <Tag
        key={`${keyPrefix}-list`}
        className={`my-2 space-y-1 pl-5 text-sm leading-relaxed text-slate-700 ${
          ordered ? "list-decimal" : "list-disc"
        }`}
      >
        {listItems.map((item, i) => (
          <li key={i}>{renderInline(item.text)}</li>
        ))}
      </Tag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trimEnd();

    if (line.trim().startsWith("```")) {
      flushList(`line-${idx}`);
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        inCodeBlock = false;
        elements.push(
          <pre
            key={`code-${idx}`}
            className="my-3 overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-xs text-slate-100"
          >
            <code>{codeLines.join("\n")}</code>
          </pre>
        );
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      return;
    }

    if (line.trim() === "") {
      flushList(`line-${idx}`);
      return;
    }

    const h1 = line.match(/^#\s+(.+)$/);
    if (h1) {
      flushList(`line-${idx}`);
      elements.push(
        <h1
          key={`h1-${idx}`}
          className="mt-4 mb-2 border-b border-slate-200 pb-1.5 text-lg font-bold text-slate-900 first:mt-0"
        >
          {renderInline(h1[1])}
        </h1>
      );
      return;
    }

    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      flushList(`line-${idx}`);
      elements.push(
        <h2
          key={`h2-${idx}`}
          className="mt-4 mb-1.5 text-base font-bold text-[#014697] first:mt-0"
        >
          {renderInline(h2[1])}
        </h2>
      );
      return;
    }

    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      flushList(`line-${idx}`);
      elements.push(
        <h3
          key={`h3-${idx}`}
          className="mt-3 mb-1 text-sm font-bold text-slate-800"
        >
          {renderInline(h3[1])}
        </h3>
      );
      return;
    }

    const ul = line.match(/^\s*[-*]\s+(.+)$/);
    if (ul) {
      if (listItems.length > 0 && listItems[0].ordered) {
        flushList(`line-${idx}`);
      }
      listItems.push({ ordered: false, text: ul[1] });
      return;
    }

    const ol = line.match(/^\s*\d+\.\s+(.+)$/);
    if (ol) {
      if (listItems.length > 0 && !listItems[0].ordered) {
        flushList(`line-${idx}`);
      }
      listItems.push({ ordered: true, text: ol[1] });
      return;
    }

    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flushList(`line-${idx}`);
      elements.push(
        <blockquote
          key={`quote-${idx}`}
          className="my-2 border-l-4 border-[#014697]/40 bg-slate-50 px-3 py-2 text-sm text-slate-700"
        >
          {renderInline(quote[1])}
        </blockquote>
      );
      return;
    }

    flushList(`line-${idx}`);
    elements.push(
      <p key={`p-${idx}`} className="my-2 text-sm leading-relaxed text-slate-700">
        {renderInline(line)}
      </p>
    );
  });

  flushList("end");

  return <div className="space-y-1">{elements}</div>;
}
