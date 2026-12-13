// Section headings in an article body, shared by the renderer and the contents list.

// Many articles mark sections with a bold line instead of "##". Treat one as a
// heading only when it reads as a title: short, and most longer words capitalised.
function isTitleLine(text: string): boolean {
  if (text.length > 90 || text.includes("**")) return false;
  const words = text.split(/\s+/).filter((w) => w.replace(/[^A-Za-z]/g, "").length > 3);
  if (words.length === 0) return false;
  return words.filter((w) => /^[^a-z]*[A-Z]/.test(w)).length / words.length >= 0.7;
}

export function headingText(line: string): string | null {
  const md = line.match(/^##?\s+(.+)/);
  if (md) return md[1].replace(/\*\*/g, "").trim();
  const bold = line.trim().match(/^\*\*(.+)\*\*$/);
  return bold && isTitleLine(bold[1]) ? bold[1].trim() : null;
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
}

export function getHeadings(body: string): { id: string; text: string }[] {
  const out: { id: string; text: string }[] = [];
  let code = false;
  for (const line of body.split("\n")) {
    if (line.trim().startsWith("```")) { code = !code; continue; }
    if (code) continue;
    const text = headingText(line);
    if (text) out.push({ id: slugify(text), text });
  }
  return out;
}
