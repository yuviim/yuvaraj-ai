"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { FORMAT_LABELS, PILLARS, PILLAR_META, formatDate } from "@/lib/library";
import { toMarkdownTable } from "@/lib/tables";

const pillarLabels: Record<string, string> = Object.fromEntries(
  PILLARS.map((p) => [p, PILLAR_META[p].short])
);

interface ContentItem {
  id: string;
  title: string;
  slug: string;
  body: string | null;
  pillar: string;
  format: string;
  source: string;
  status: string;
  publishedAt: string | null;
  readingTimeMin: number | null;
  coverImage: string | null;
}

interface ToastMsg {
  id: number;
  text: string;
  type: "success" | "error" | "info";
}

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([^&\s]+)/,
    /youtu\.be\/([^?\s]+)/,
    /youtube\.com\/embed\/([^?\s]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  if (/^[a-zA-Z0-9_-]{11}$/.test(url.trim())) return url.trim();
  return null;
}

// Resize + compress an image client-side before upload, so files always match
// the site's actual display width instead of uploading raw, oversized screenshots.
function resizeImage(file: File, maxWidth = 1600, quality = 0.9): Promise<File> {
  return new Promise((resolve) => {
    // Skip resizing for already-small files or non-standard image types (e.g. SVG)
    if (file.type === "image/svg+xml" || file.size < 200 * 1024) {
      resolve(file);
      return;
    }
    // Diagrams and screenshots have fine text and thin lines — JPEG's lossy
    // compression visibly softens that. Only photos (already JPEG) get re-encoded
    // as JPEG; everything else (PNG screenshots, diagrams) stays lossless PNG.
    const outputType = file.type === "image/jpeg" || file.type === "image/jpg" ? "image/jpeg" : "image/png";
    const outputExt = outputType === "image/jpeg" ? ".jpg" : ".png";

    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxWidth / img.width);
      const targetW = Math.round(img.width * scale);
      const targetH = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) { resolve(file); return; }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      canvas.toBlob(
        (blob) => {
          if (!blob) { resolve(file); return; }
          const newName = file.name.replace(/\.\w+$/, "") + outputExt;
          resolve(new File([blob], newName, { type: outputType }));
        },
        outputType,
        outputType === "image/jpeg" ? quality : undefined
      );
    };
    img.onerror = () => resolve(file);
    img.src = url;
  });
}

export default function ContentStudio() {
  const [view, setView] = useState<"editor" | "library">("editor");
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [library, setLibrary] = useState<ContentItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState("ALL");
  const [content, setContent] = useState({
    title: "",
    body: "",
    pillar: "DP",
    format: "ARTICLE",
    status: "DRAFT",
    publishDate: new Date().toISOString().split("T")[0],
    coverImage: "",
  });

  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const showToast = useCallback((text: string, type: ToastMsg["type"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDraggingImage, setIsDraggingImage] = useState(false);

  const fetchLibrary = useCallback(async () => {
    try {
      const res = await fetch("/api/content");
      if (res.ok) setLibrary(await res.json());
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => { fetchLibrary(); }, [fetchLibrary]);

  const handleSave = async (publishStatus: string) => {
    if (content.title.trim().length === 0) {
      showToast("Title is required", "error");
      return;
    }
    setSaving(true);
    try {
      const endpoint = editingId ? "/api/content/" + editingId : "/api/content";
      const method = editingId ? "PUT" : "POST";
      const payload: Record<string, unknown> = {
        ...content,
        status: publishStatus,
      };
      if (content.publishDate) {
        payload.publishedAt = new Date(content.publishDate).toISOString();
      }
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        showToast(publishStatus === "PUBLISHED" ? "Published successfully" : "Saved as draft", "success");
        setContent({ title: "", body: "", pillar: "DP", format: "ARTICLE", status: "DRAFT", publishDate: new Date().toISOString().split("T")[0], coverImage: "" });
        setEditingId(null);
        fetchLibrary();
      } else {
        const err = await res.json();
        showToast("Error: " + (err.error || "Unknown"), "error");
      }
    } catch (e) {
      showToast("Error: " + e, "error");
    }
    setSaving(false);
  };

  const handleEdit = (item: ContentItem) => {
    setContent({
      title: item.title,
      body: item.body || "",
      pillar: item.pillar,
      format: item.format,
      status: item.status,
      publishDate: item.publishedAt ? new Date(item.publishedAt).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
      coverImage: item.coverImage || "",
    });
    setEditingId(item.id);
    setView("editor");
    setPreview(false);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch("/api/content/" + id, { method: "DELETE" });
      if (res.ok) {
        fetchLibrary();
        showToast("Deleted", "info");
      }
    } catch (e) {
      showToast("Error: " + e, "error");
    }
    setConfirmDeleteId(null);
  };

  const handleNew = () => {
    setContent({ title: "", body: "", pillar: "DP", format: "ARTICLE", status: "DRAFT", publishDate: new Date().toISOString().split("T")[0], coverImage: "" });
    setEditingId(null);
    setView("editor");
    setPreview(false);
  };

  const insertAtCursor = useCallback((text: string) => {
    setContent(prev => {
      if (typeof document === "undefined") return { ...prev, body: prev.body + text };
      const ta = document.getElementById("editor-body") as HTMLTextAreaElement | null;
      if (!ta) return { ...prev, body: prev.body + text };
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const updated = prev.body.substring(0, start) + text + prev.body.substring(end);
      setTimeout(() => { ta.focus(); ta.selectionStart = ta.selectionEnd = start + text.length; }, 0);
      return { ...prev, body: updated };
    });
  }, []);

  const uploadAndInsertImage = async (file: File) => {
    setUploading(true);
    try {
      const resized = await resizeImage(file);
      const formData = new FormData();
      formData.append("file", resized);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        const defaultAlt = file.name.replace(/\.\w+$/, "").replace(/[-_]/g, " ");
        const altText = typeof window !== "undefined"
          ? (window.prompt("Image description (tip: include 'architecture' or 'diagram' for full-width display):", defaultAlt) || defaultAlt)
          : defaultAlt;
        insertAtCursor("\n![" + altText + "](" + data.url + ")\n");
      } else {
        const err = await res.json();
        showToast("Upload failed: " + (err.error || "Unknown"), "error");
      }
    } catch (err) {
      showToast("Upload failed: " + err, "error");
    }
    setUploading(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes("Files")) setIsDraggingImage(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingImage(false);
  };
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingImage(false);
    const file = Array.from(e.dataTransfer.files).find((f) => f.type.startsWith("image/"));
    if (!file) {
      showToast("Drop an image file to upload", "error");
      return;
    }
    await uploadAndInsertImage(file);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadAndInsertImage(file);
    e.target.value = "";
  };

  const [coverUploading, setCoverUploading] = useState(false);
  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverUploading(true);
    try {
      // Cover images render at 16:9 in cards, so a tighter max width is enough
      const resized = await resizeImage(file, 1280, 0.85);
      const formData = new FormData();
      formData.append("file", resized);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setContent((prev) => ({ ...prev, coverImage: data.url }));
      } else {
        const err = await res.json();
        showToast("Cover upload failed: " + (err.error || "Unknown"), "error");
      }
    } catch (err) {
      showToast("Cover upload failed: " + err, "error");
    }
    setCoverUploading(false);
    e.target.value = "";
  };

  const insertMarkdown = (syntax: string) => {
    if (typeof document === "undefined") return;
    const ta = document.getElementById("editor-body") as HTMLTextAreaElement | null;
    const start = ta ? ta.selectionStart : 0;
    const end = ta ? ta.selectionEnd : 0;
    const selected = content.body.substring(start, end);

    switch (syntax) {
      case "bold":
        insertAtCursor("**" + (selected || "bold text") + "**");
        break;
      case "italic":
        insertAtCursor("*" + (selected || "italic text") + "*");
        break;
      case "h1":
        insertAtCursor("\n# " + (selected || "Heading 1") + "\n");
        break;
      case "h2":
        insertAtCursor("\n## " + (selected || "Heading 2") + "\n");
        break;
      case "ul":
        insertAtCursor("\n- " + (selected || "List item"));
        break;
      case "ol":
        insertAtCursor("\n1. " + (selected || "List item"));
        break;
      case "code":
        if (selected && selected.includes("\n")) {
          insertAtCursor("\n```\n" + selected + "\n```\n");
        } else {
          insertAtCursor("`" + (selected || "code") + "`");
        }
        break;
      case "quote":
        insertAtCursor("\n> " + (selected || "Quote text") + "\n");
        break;
      case "table":
        insertAtCursor("\n" + toMarkdownTable(selected) + "\n");
        break;
      case "link": {
        const linkUrl = window.prompt("Enter URL:", "https://");
        if (linkUrl) {
          const linkText = selected || window.prompt("Link text:", "Click here") || "Link";
          insertAtCursor("[" + linkText + "](" + linkUrl + ")");
        }
        break;
      }
      case "image": {
        const fi = document.getElementById("image-upload") as HTMLInputElement | null;
        if (fi) fi.click();
        break;
      }
      case "youtube": {
        const ytUrl = window.prompt("Paste YouTube URL or video ID:");
        if (ytUrl) {
          const videoId = extractYouTubeId(ytUrl);
          if (videoId) {
            insertAtCursor("\nhttps://www.youtube.com/watch?v=" + videoId + "\n");
          } else {
            showToast("Could not extract YouTube video ID.", "error");
          }
        }
        break;
      }
    }
  };

  const toolbarButtons = [
    { label: "H1", cmd: "h1" }, { label: "H2", cmd: "h2" },
    { label: "B", cmd: "bold" }, { label: "I", cmd: "italic" },
    { label: "Link", cmd: "link" }, { label: "Quote", cmd: "quote" },
    { label: "Code", cmd: "code" }, { label: "List", cmd: "ul" },
    { label: "Numbered", cmd: "ol" }, { label: "Table", cmd: "table" },
    { label: "Image", cmd: "image" },
    { label: "Video", cmd: "youtube" },
  ];

  const words = content.body.trim().split(/\s+/).filter(Boolean).length;
  const shown = library.filter((i) =>
    filter === "ALL" ? true : filter === "DRAFTS" ? i.status !== "PUBLISHED" : i.pillar === filter
  );
  const openLibrary = (f: string) => { setFilter(f); setView("library"); fetchLibrary(); };
  const isPublished = Boolean(editingId) && content.status === "PUBLISHED";
  const navItem = (f: string, label: string, count: number) => (
    <button key={f} type="button" className="cs-nav" aria-current={view === "library" && filter === f ? "page" : undefined} onClick={() => openLibrary(f)}>
      {label} <span className="muted" style={{ fontWeight: 400 }}>{count}</span>
    </button>
  );

  return (
    <div>
      <style dangerouslySetInnerHTML={{ __html: `
        .cs-btn { height: 40px; padding: 0 20px; border: 1px solid var(--ink); background: transparent; color: var(--ink); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
        .cs-btn:hover:not(:disabled) { background: var(--band); }
        .cs-btn-pri { background: var(--ink); color: var(--paper); }
        .cs-btn-pri:hover:not(:disabled) { background: #24303F; }
        .cs-btn:disabled { opacity: .55; cursor: default; }
        .cs-text, .cs-nav, .cs-tool { border: 0; background: transparent; font: inherit; font-size: 14px; color: var(--ink); cursor: pointer; padding: 0; text-align: left; }
        .cs-text { text-decoration: underline; text-decoration-color: var(--link-line); text-underline-offset: 5px; }
        .cs-text:hover, .cs-nav:hover, .cs-tool:hover { color: var(--teal); }
        .cs-nav[aria-current="page"] { font-weight: 600; text-decoration: underline; text-underline-offset: 5px; }
        .cs-tool { padding: 8px 12px; }
        .cs-group { display: flex; flex-direction: column; gap: 10px; }
        .cs-grid { display: grid; grid-template-columns: 220px minmax(0, 1fr) 300px; min-height: calc(100vh - 73px); }
        .cs-grid.is-library { grid-template-columns: 220px minmax(0, 1fr); }
        .cs-side { border-right: 1px solid var(--line); padding: 28px 24px; display: flex; flex-direction: column; gap: 28px; font-size: 14px; }
        .cs-settings { border-left: 1px solid var(--line); padding: 28px; display: flex; flex-direction: column; gap: 22px; font-size: 14px; }
        .cs-settings .field { gap: 6px; }
        .cs-settings .field select, .cs-settings .field input { font-size: 15px; padding: 8px 0; }
        .cs-main { padding: 40px 56px; min-width: 0; display: flex; flex-direction: column; gap: 24px; }
        .cs-title { border: 0; background: transparent; font-family: var(--serif); font-size: 44px; line-height: 1.15; color: var(--ink); width: 100%; padding: 0; resize: none; field-sizing: content; overflow: hidden; }
        .cs-title::placeholder, .cs-body::placeholder { color: var(--muted); }
        .cs-body { flex: 1; min-height: 55vh; width: 100%; border: 0; background: transparent; resize: vertical; font-family: var(--serif); font-size: 20px; line-height: 1.7; color: #1E2733; padding: 0; }
        .cs-row { display: grid; grid-template-columns: 110px 40px minmax(0, 1fr) 100px auto; gap: 20px; align-items: baseline; padding: 20px 0; border-bottom: 1px solid var(--line); }
        .cs-spinner { width: 13px; height: 13px; border-radius: 50%; border: 2px solid rgba(11,107,91,.25); border-top-color: var(--teal); animation: cs-spin .7s linear infinite; display: inline-block; }
        @keyframes cs-spin { to { transform: rotate(360deg); } }
        @keyframes cs-toast-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes cs-modal-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes cs-overlay-in { from { opacity: 0; } to { opacity: 1; } }
        @media (max-width: 1100px) {
          .cs-grid, .cs-grid.is-library { grid-template-columns: minmax(0, 1fr); }
          .cs-side { border-right: 0; border-bottom: 1px solid var(--line); }
          .cs-settings { border-left: 0; border-top: 1px solid var(--line); }
          .cs-main { padding: 32px 24px; }
          .cs-title { font-size: 32px; }
          .cs-row { grid-template-columns: minmax(0, 1fr); gap: 8px; }
        }
      ` }} />

      <header style={{ borderBottom: "1px solid var(--line)", background: "var(--paper)", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "16px", padding: "16px 32px" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "14px" }}>
            <span style={{ fontFamily: "var(--serif)", fontSize: "22px", fontWeight: 500, lineHeight: 1.2 }}>Yuvaraj</span>
            <h1 className="lab">Content Studio</h1>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 24px", fontSize: "14px" }}>
            <Link href="/" className="ulink">View site</Link>
            {view === "editor" && (
              <>
                <button type="button" className="cs-text" onClick={() => setPreview(!preview)}>{preview ? "Back to editing" : "Preview"}</button>
                <button type="button" className="cs-btn" onClick={() => handleSave("DRAFT")} disabled={saving}>
                  {isPublished ? "Unpublish to draft" : "Save draft"}
                </button>
                <button type="button" className="cs-btn cs-btn-pri" onClick={() => handleSave("PUBLISHED")} disabled={saving}>
                  {saving ? "Saving…" : isPublished ? "Update" : "Publish"}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className={view === "library" ? "cs-grid is-library" : "cs-grid"}>
        <nav aria-label="Studio" className="cs-side">
          <button type="button" className="cs-btn" style={{ textAlign: "left", padding: "0 14px" }} onClick={handleNew}>+ New entry</button>
          <div className="cs-group">
            <span className="lab">Library</span>
            {navItem("ALL", "All entries", library.length)}
            {navItem("DRAFTS", "Drafts", library.filter((i) => i.status !== "PUBLISHED").length)}
          </div>
          <div className="cs-group">
            <span className="lab">Topics</span>
            {Object.keys(pillarLabels).map((p) => navItem(p, pillarLabels[p], library.filter((i) => i.pillar === p).length))}
          </div>
          <div className="cs-group">
            <span className="lab">Signals</span>
            <Link href="/admin/signals" className="cs-nav">Review queue</Link>
          </div>
        </nav>

        {view === "library" ? (
          <main className="cs-main">
            <h2 style={{ fontSize: "44px", lineHeight: 1.15 }}>
              {filter === "ALL" ? "All entries" : filter === "DRAFTS" ? "Drafts" : pillarLabels[filter]}
            </h2>
            <div style={{ borderTop: "1px solid var(--ink)" }}>
              {shown.length === 0 && <p className="body" style={{ padding: "24px 0" }}>Nothing here yet.</p>}
              {shown.map((item) => (
                <div key={item.id} className="cs-row">
                  <span className="lab">{item.publishedAt ? formatDate(item.publishedAt) : "No date"}</span>
                  <span className="lab">{item.pillar}</span>
                  <span style={{ fontFamily: "var(--serif)", fontSize: "20px", lineHeight: 1.3 }}>{item.title}</span>
                  <span className="lab" style={{ color: item.status === "PUBLISHED" ? "var(--teal)" : undefined }}>{item.status.toLowerCase()}</span>
                  <span style={{ display: "flex", gap: "18px" }}>
                    <a href={"/" + item.slug} target="_blank" rel="noopener noreferrer" className="cs-text" aria-label={"View " + item.title}>View</a>
                    <button type="button" className="cs-text" onClick={() => handleEdit(item)} aria-label={"Edit " + item.title}>Edit</button>
                    <button type="button" className="cs-text" style={{ color: "#A3271B" }} onClick={() => setConfirmDeleteId(item.id)} aria-label={"Delete " + item.title}>Delete</button>
                  </span>
                </div>
              ))}
            </div>
          </main>
        ) : (
          <>
            <main className="cs-main">
              <div className="lab">Library / {pillarLabels[content.pillar]} / {editingId ? "Editing" : "New entry"}</div>
              {preview ? (
                <div style={{ maxWidth: "1040px" }}>
                  <h2 style={{ fontSize: "44px", lineHeight: 1.15, marginBottom: "24px" }}>{content.title || "Untitled"}</h2>
                  <div className="reading article-body"><MarkdownRenderer content={content.body} /></div>
                </div>
              ) : (
                <>
                  <label htmlFor="editor-title" style={{ position: "absolute", left: "-9999px" }}>Title</label>
                  <textarea
                    id="editor-title"
                    className="cs-title"
                    rows={Math.max(1, Math.ceil(content.title.length / 34))}
                    value={content.title}
                    onChange={(e) => setContent({ ...content, title: e.target.value.replace(/\n/g, " ") })}
                    placeholder="Title"
                  />
                  <div role="toolbar" aria-label="Formatting" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", padding: "8px 0" }}>
                    {toolbarButtons.map((t) => (
                      <button
                        key={t.cmd}
                        type="button"
                        className="cs-tool"
                        onClick={() => insertMarkdown(t.cmd)}
                        style={{ fontWeight: t.cmd === "bold" ? 700 : t.cmd.startsWith("h") ? 600 : 400, fontStyle: t.cmd === "italic" ? "italic" : undefined }}
                      >
                        {t.label}
                      </button>
                    ))}
                    <span className="muted" style={{ marginLeft: "auto", fontSize: "13px" }}>
                      Markdown &middot; {words} words &middot; ~{Math.max(1, Math.round(words / 200))} min
                    </span>
                  </div>
                  <input type="file" id="image-upload" accept="image/*" style={{ display: "none" }} onChange={handleImageUpload} />
                  {uploading && (
                    <div role="status" style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "var(--teal)" }}>
                      <span className="cs-spinner" /> Optimizing and uploading image&hellip;
                    </div>
                  )}
                  <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column" }}>
                    {isDraggingImage && (
                      <div style={{ position: "absolute", inset: 0, zIndex: 5, border: "1px dashed var(--ink)", background: "rgba(239,236,228,.94)", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", fontWeight: 600 }}>
                        Drop image to upload
                      </div>
                    )}
                    <textarea
                      id="editor-body"
                      aria-label="Body"
                      className="cs-body"
                      value={content.body}
                      onChange={(e) => setContent({ ...content, body: e.target.value })}
                      placeholder={"Start writing in markdown.\n\n## Heading\n**bold** *italic*\n- bullet points\n> quote\n\nDrag an image in, or use Image and Video above."}
                    />
                  </div>
                </>
              )}
            </main>

            <aside aria-label="Entry settings" className="cs-settings">
              <div className="field">
                <span className="lab">Status</span>
                <span style={{ fontSize: "15px", fontWeight: 600, color: isPublished ? "var(--teal)" : undefined }}>
                  {!editingId ? "Not saved yet" : isPublished ? "Published" : "Draft"}
                </span>
              </div>
              <div className="field">
                <label htmlFor="cs-topic" className="lab">Topic</label>
                <select id="cs-topic" value={content.pillar} onChange={(e) => setContent({ ...content, pillar: e.target.value })}>
                  {Object.keys(pillarLabels).map((p) => <option key={p} value={p}>{p + " · " + pillarLabels[p]}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="cs-format" className="lab">Format</label>
                <select id="cs-format" value={content.format} onChange={(e) => setContent({ ...content, format: e.target.value })}>
                  {Object.entries(FORMAT_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="cs-date" className="lab">Publish date</label>
                <input id="cs-date" type="date" value={content.publishDate} onChange={(e) => setContent({ ...content, publishDate: e.target.value })} />
              </div>
              <div className="field">
                <span className="lab">Cover</span>
                {content.coverImage ? (
                  <>
                    <img src={content.coverImage} alt="Cover preview" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block", background: "var(--band)" }} />
                    <button type="button" className="cs-text" style={{ alignSelf: "flex-start", marginTop: "6px" }} onClick={() => setContent({ ...content, coverImage: "" })}>Remove cover</button>
                  </>
                ) : (
                  <>
                    <input
                      type="file"
                      id="cover-image-upload"
                      accept="image/*"
                      disabled={coverUploading}
                      onChange={handleCoverImageUpload}
                      style={{ position: "absolute", width: "1px", height: "1px", padding: 0, opacity: 0 }}
                    />
                    <label htmlFor="cover-image-upload" style={{ width: "100%", aspectRatio: "16 / 9", background: PILLAR_META[content.pillar]?.tint, color: PILLAR_META[content.pillar]?.ink, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, cursor: coverUploading ? "default" : "pointer" }}>
                      {coverUploading ? "Uploading…" : "Upload cover"}
                    </label>
                  </>
                )}
              </div>
            </aside>
          </>
        )}
      </div>

      {/* Toast notifications — replaces native browser alerts */}
      <div style={{ position: "fixed", bottom: "22px", right: "22px", zIndex: 200, display: "flex", flexDirection: "column", gap: "8px" }}>
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              animation: "cs-toast-in .2s ease-out",
              padding: "12px 18px", borderRadius: "0", fontSize: "13px", fontWeight: 600,
              color: t.type === "error" ? "#991B1B" : t.type === "info" ? "#3A4350" : "#065F46",
              background: t.type === "error" ? "#FEF2F2" : t.type === "info" ? "#EFECE4" : "#ECFDF5",
              border: "1px solid " + (t.type === "error" ? "#FECACA" : t.type === "info" ? "#D8D3C8" : "#A7F3D0"),
              boxShadow: "none", maxWidth: "320px",
            }}
          >
            {t.text}
          </div>
        ))}
      </div>

      {/* Delete confirmation modal — replaces native browser confirm */}
      {confirmDeleteId && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(14,27,51,.5)", zIndex: 300,
            display: "flex", alignItems: "center", justifyContent: "center",
            animation: "cs-overlay-in .15s ease-out",
          }}
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff", borderRadius: "0", padding: "26px", width: "340px",
              border: "1px solid #0E1621", animation: "cs-modal-in .18s ease-out",
            }}
          >
            <div style={{ fontSize: "16px", fontWeight: 500, color: "#0E1621", marginBottom: "8px" }}>Delete this content?</div>
            <div style={{ fontSize: "13px", color: "#5E6672", marginBottom: "20px", lineHeight: 1.5 }}>
              This can&rsquo;t be undone. The article, video, or note will be permanently removed from the library.
            </div>
            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
              <button
                onClick={() => setConfirmDeleteId(null)}
                style={{ fontSize: "12.5px", fontWeight: 600, color: "#3A4350", padding: "8px 16px", borderRadius: "0", border: "1px solid #D8D3C8", background: "#fff", cursor: "pointer", fontFamily: "inherit" }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDeleteId)}
                style={{ fontSize: "12.5px", fontWeight: 700, color: "#fff", padding: "8px 16px", borderRadius: "0", border: "none", background: "#DC2626", cursor: "pointer", fontFamily: "inherit" }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}