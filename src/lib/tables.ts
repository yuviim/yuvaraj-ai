// GitHub-style pipe tables, shared by the renderer and Content Studio.

export type TableAlign = "left" | "center" | "right" | undefined;

export interface ParsedTable {
  header: string[];
  align: TableAlign[];
  rows: string[][];
  /** Index of the last line that belongs to the table. */
  end: number;
}

// Split a row on unescaped pipes. Outer pipes are optional; "\|" is a literal pipe.
// Returns null when the line has no unescaped pipe, so it can't be a table row.
function splitRow(line: string): string[] | null {
  const cells: string[] = [];
  const text = line.trim();
  let cell = "";
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\\" && text[i + 1] === "|") {
      cell += "|";
      i++;
    } else if (text[i] === "|") {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += text[i];
    }
  }
  if (cells.length === 0) return null;
  if (text.startsWith("|")) cells.shift();
  // Text after the last pipe is a cell; nothing after it means a closing pipe.
  if (cell.trim() || cells.length === 0) cells.push(cell.trim());
  return cells;
}

function parseAlign(cell: string): TableAlign {
  if (cell.startsWith(":") && cell.endsWith(":")) return "center";
  if (cell.endsWith(":")) return "right";
  return cell.startsWith(":") ? "left" : undefined;
}

// Lines that start another block end the table, even if they contain a pipe.
const OTHER_BLOCK = /^(#{1,3} |> |- |\d+\.\s|\s*```)/;

/** Parse the table whose header is at lines[start], or return null if there isn't one. */
export function parseTable(lines: string[], start: number): ParsedTable | null {
  const header = splitRow(lines[start]);
  const separator = header && start + 1 < lines.length ? splitRow(lines[start + 1]) : null;
  if (!header || !separator || separator.length !== header.length) return null;
  if (!separator.every((c) => /^:?-+:?$/.test(c))) return null;

  const rows: string[][] = [];
  let end = start + 1;
  while (end + 1 < lines.length && !OTHER_BLOCK.test(lines[end + 1])) {
    const cells = splitRow(lines[end + 1]);
    if (!cells) break;
    // As on GitHub: short rows are padded, extra cells are dropped.
    rows.push(header.map((_, c) => cells[c] ?? ""));
    end++;
  }
  return { header, align: separator.map(parseAlign), rows, end };
}

// Split one line of comma- or tab-separated text, honouring "quoted, cells".
function splitDelimited(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted && ch === '"' && line[i + 1] === '"') {
      cell += '"';
      i++;
    } else if (ch === '"' && (quoted || cell.trim() === "")) {
      quoted = !quoted;
    } else if (ch === delimiter && !quoted) {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += ch;
    }
  }
  cells.push(cell.trim());
  return cells;
}

const TEMPLATE = [
  ["Column 1", "Column 2", "Column 3"],
  ["Cell", "Cell", "Cell"],
  ["Cell", "Cell", "Cell"],
];

/** Markdown table from comma- or tab-separated text (first line is the header), or a blank template. */
export function toMarkdownTable(selected: string): string {
  const lines = selected.split("\n").filter((l) => l.trim());
  const delimiter = selected.includes("\t") ? "\t" : ",";
  const rows = lines.length
    ? lines.map((l) => splitDelimited(l, delimiter).map((c) => c.replace(/\|/g, "\\|")))
    : TEMPLATE;
  const width = Math.max(...rows.map((r) => r.length));
  const toLine = (cells: string[]) =>
    "| " + Array.from({ length: width }, (_, c) => cells[c] ?? "").join(" | ") + " |";
  return [toLine(rows[0]), toLine(Array(width).fill("---")), ...rows.slice(1).map(toLine)].join("\n");
}
