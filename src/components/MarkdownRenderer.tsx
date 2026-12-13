// src/components/MarkdownRenderer.tsx
"use client";

import React from "react";
import { headingText, slugify } from "@/lib/headings";
import { parseTable } from "@/lib/tables";

interface MarkdownRendererProps {
  content: string;
}

// Parse inline markdown: **bold**, *italic*, [links](url), `code`, ![images](url)
function parseInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // Image: ![alt](url)
    const imgMatch = remaining.match(/^!\[([^\]]*)\]\(([^)]+)\)/);
    if (imgMatch) {
      nodes.push(
        <img
          key={key++}
          src={imgMatch[2]}
          alt={imgMatch[1]}
          style={{ maxWidth: "100%", border: "1px solid var(--line)", margin: "16px 0" }}
        />
      );
      remaining = remaining.slice(imgMatch[0].length);
      continue;
    }

    // Link: [text](url)
    const linkMatch = remaining.match(/^\[([^\]]+)\]\(([^)]+)\)/);
    if (linkMatch) {
      nodes.push(
        <a
          key={key++}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="ulink ulink-teal"
        >
          {linkMatch[1]}
        </a>
      );
      remaining = remaining.slice(linkMatch[0].length);
      continue;
    }

    // Bold: **text**
    const boldMatch = remaining.match(/^\*\*(.+?)\*\*/);
    if (boldMatch) {
      nodes.push(<strong key={key++}>{boldMatch[1]}</strong>);
      remaining = remaining.slice(boldMatch[0].length);
      continue;
    }

    // Italic: *text*
    const italicMatch = remaining.match(/^\*(.+?)\*/);
    if (italicMatch) {
      nodes.push(<em key={key++}>{italicMatch[1]}</em>);
      remaining = remaining.slice(italicMatch[0].length);
      continue;
    }

    // Inline code: `text`
    const codeMatch = remaining.match(/^`(.+?)`/);
    if (codeMatch) {
      nodes.push(
        <code
          key={key++}
          style={{
            background: "var(--band)",
            padding: "1px 6px",
            fontSize: "0.82em",
            fontFamily: "var(--mono)",
            color: "var(--ink)",
          }}
        >
          {codeMatch[1]}
        </code>
      );
      remaining = remaining.slice(codeMatch[0].length);
      continue;
    }

    // Plain text - consume until next special char
    const nextSpecial = remaining.slice(1).search(/[*`!\[]/);
    if (nextSpecial === -1) {
      nodes.push(remaining);
      break;
    } else {
      nodes.push(remaining.slice(0, nextSpecial + 1));
      remaining = remaining.slice(nextSpecial + 1);
    }
  }

  return nodes;
}

// Extract YouTube video ID from various URL formats
function getYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([^&\s]+)/,
    /youtu\.be\/([^?\s]+)/,
    /youtube\.com\/embed\/([^?\s]+)/,
    /\[youtube:([^\]]+)\]/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let key = 0;
  let videoSeen = false;
  let inCodeBlock = false;
  let codeLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code blocks: ```
    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        elements.push(
          <pre
            key={key++}
            style={{
              background: "var(--ink)",
              color: "#E6E9EE",
              padding: "20px 24px",
              fontSize: "14px",
              lineHeight: 1.65,
              overflowX: "auto",
              margin: "28px 0",
              fontFamily: "var(--mono)",
            }}
          >
            <code>{codeLines.join("\n")}</code>
          </pre>
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    // YouTube embed: [youtube:VIDEO_ID] or raw YouTube URL
    const youtubeId = getYouTubeId(line.trim());
    if (youtubeId && line.trim().length < 100) {
      elements.push(
        <div key={key++} id={videoSeen ? undefined : "video"} style={{ margin: "32px 0", border: "1px solid var(--line)", overflow: "hidden", aspectRatio: "16/9" }}>
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${youtubeId}`}
            style={{ border: "none" }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
      videoSeen = true;
      continue;
    }

    // Empty line
    if (line.trim().length === 0) {
      elements.push(<div key={key++} style={{ height: "6px" }} />);
      continue;
    }

    // Section headings: "# text", "## text", or a bold line written as a title.
    // The page title is the only h1, so "# " renders as a section heading too.
    const section = headingText(line);
    if (section) {
      elements.push(
        <h2 key={key++} id={slugify(section)} style={{ fontSize: "26px", fontWeight: 600, margin: "36px 0 10px", lineHeight: 1.3, letterSpacing: "-0.01em" }}>
          {parseInline(section)}
        </h2>
      );
      continue;
    }

    // Heading 3: ### text
    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={key++} style={{ fontSize: "21px", fontWeight: 600, margin: "24px 0 8px", lineHeight: 1.3 }}>
          {parseInline(line.slice(4))}
        </h3>
      );
      continue;
    }

    // Blockquote: > text
    if (line.startsWith("> ")) {
      elements.push(
        <blockquote
          key={key++}
          style={{
            borderLeft: "1px solid var(--ink)",
            padding: "8px 0 8px 32px",
            color: "var(--ink)",
            margin: "20px 0",
            fontStyle: "italic",
            fontFamily: "var(--serif)",
            fontSize: "clamp(25px, 2.6vw, 34px)",
            lineHeight: 1.3,
          }}
        >
          {parseInline(line.slice(2))}
        </blockquote>
      );
      continue;
    }

    // Unordered list: - text
    if (line.startsWith("- ")) {
      elements.push(
        <li key={key++} style={{ marginLeft: "24px", marginBottom: "6px", lineHeight: 1.65 }}>
          {parseInline(line.slice(2))}
        </li>
      );
      continue;
    }

    // Ordered list: 1. text
    const olMatch = line.match(/^(\d+)\.\s(.+)/);
    if (olMatch) {
      elements.push(
        <li key={key++} style={{ marginLeft: "24px", marginBottom: "6px", lineHeight: 1.65, listStyleType: "decimal", counterSet: `list-item ${olMatch[1]}` }}>
          {parseInline(olMatch[2])}
        </li>
      );
      continue;
    }

    // Horizontal rule: ---
    if (line.trim() === "---" || line.trim() === "***") {
      elements.push(
        <hr key={key++} style={{ border: "none", borderTop: "1px solid var(--line)", margin: "48px 0" }} />
      );
      continue;
    }

    // Image on its own line: ![alt](url)
    const imgLineMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgLineMatch) {
      const src = imgLineMatch[2];
      const alt = imgLineMatch[1];
      const lowerAlt = alt.toLowerCase();
      const lowerSrc = src.toLowerCase();
      // Detect diagrams by alt text, filename, or if it's clearly a full-width image
      const isDiagram = lowerAlt.includes("architecture") ||
                        lowerAlt.includes("diagram") ||
                        lowerAlt.includes("reference") ||
                        lowerAlt.includes("flow") ||
                        lowerAlt.includes("system") ||
                        lowerSrc.includes("architecture") ||
                        lowerSrc.includes("diagram") ||
                        lowerSrc.includes("enterprise");
      // All standalone images get generous width; diagrams break out further
      elements.push(
        <figure key={key++} className="article-diagram" style={{ margin: isDiagram ? "28px -60px" : "24px -40px", padding: 0 }}>
          <a href={src} target="_blank" rel="noopener noreferrer" style={{ display: "block", cursor: "zoom-in" }}>
            <img
              src={src}
              alt={alt}
              loading="lazy"
              style={{
                width: "100%",
                maxWidth: isDiagram ? "960px" : "900px",
                border: "1px solid var(--line)",
                background: "#fff",
                display: "block",
                margin: "0 auto",
              }}
            />
          </a>
          {alt && (
            <figcaption className="lab" style={{ fontSize: "11.5px", marginTop: "12px", textAlign: "center", textTransform: "none", letterSpacing: "0.02em" }}>
              {alt} — click to view full size
            </figcaption>
          )}
        </figure>
      );
      continue;
    }

    // Table: header row, separator row, then body rows
    const table = parseTable(lines, i);
    if (table) {
      const cell = (c: number): React.CSSProperties => ({
        padding: "10px 16px 10px 0",
        minWidth: "110px",
        textAlign: table.align[c] ?? "left",
        verticalAlign: "top",
        borderBottom: "1px solid var(--line)",
      });
      elements.push(
        <div key={key++} role="region" aria-label="Table" tabIndex={0} style={{ overflowX: "auto", margin: "14px 0 20px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88em", lineHeight: 1.5 }}>
            <thead>
              <tr>
                {table.header.map((text, c) => (
                  <th key={c} scope="col" style={{ ...cell(c), fontWeight: 600, color: "var(--ink)", borderBottom: "1px solid var(--ink)" }}>
                    {parseInline(text)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((text, c) => (
                    <td key={c} style={cell(c)}>{parseInline(text)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      i = table.end;
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={key++} style={{ marginBottom: "12px", lineHeight: 1.65 }}>
        {parseInline(line)}
      </p>
    );
  }

  return <div>{elements}</div>;
}
