"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";

const pillarColors: Record<string, string> = {
  DP: "#0B6B5B", ES: "#7C3AED", AA: "#F59E0B", SV: "#10B981", KX: "#00B894",
};
const pillarBgs: Record<string, string> = {
  DP: "#E3EFEB", ES: "#F3EEFE", AA: "#FEF6E7", SV: "#E9FAF3", KX: "#E6FAF4",
};
const pillarLabels: Record<string, string> = {
  DP: "Data Platforms", ES: "Enterprise AI - NexusIQ", AA: "Agentic AI", SV: "Sovereign AI", KX: "Know Exasol",
};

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
  const [activeTab, setActiveTab] = useState<"publish" | "sources">("publish");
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
    { label: "B", cmd: "bold" }, { label: "I", cmd: "italic" },
    { label: "H1", cmd: "h1" }, { label: "H2", cmd: "h2" },
    { label: "\u2022 List", cmd: "ul" }, { label: "1. List", cmd: "ol" },
    { label: "</> Code", cmd: "code" }, { label: "\u275D Quote", cmd: "quote" },
    { label: "\uD83D\uDD17 Link", cmd: "link" }, { label: "\uD83D\uDDBC Upload Image", cmd: "image" },
  ];

  const specialButtons = [
    { label: "\u25B6 YouTube Embed", cmd: "youtube" },
  ];

  const renderPreviewLine = (line: string, i: number) => {
    if (line.trim().length === 0) return <br key={i} />;
    if (line.startsWith("## ")) return <h2 key={i} style={{ fontSize: "22px", fontWeight: 500, margin: "28px 0 12px" }}>{line.slice(3)}</h2>;
    if (line.startsWith("# ")) return <h1 key={i} style={{ fontSize: "28px", fontWeight: 500, margin: "28px 0 12px" }}>{line.slice(2)}</h1>;
    if (line.startsWith("- ")) return <li key={i} style={{ marginLeft: "20px", marginBottom: "6px" }}>{renderInline(line.slice(2))}</li>;
    if (line.startsWith("> ")) return <blockquote key={i} style={{ borderLeft: "3px solid #0B6B5B", paddingLeft: "16px", color: "#5E6672", margin: "16px 0" }}>{line.slice(2)}</blockquote>;

    const ytId = extractYouTubeId(line.trim());
    if (ytId && line.trim().length < 100) {
      return (
        <div key={i} style={{ margin: "20px 0", borderRadius: "0", overflow: "hidden", aspectRatio: "16/9", maxWidth: "640px" }}>
          <iframe width="100%" height="100%" src={"https://www.youtube.com/embed/" + ytId} style={{ border: "none" }} allowFullScreen />
        </div>
      );
    }

    const imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      return (
        <div key={i} style={{ margin: "16px 0", textAlign: "center" }}>
          <img src={imgMatch[2]} alt={imgMatch[1]} style={{ width: "100%", maxWidth: "620px", borderRadius: "0", border: "1px solid #D8D3C8" }} />
          {imgMatch[1] && <div style={{ fontSize: "12px", color: "#8A8F98", marginTop: "6px", textAlign: "center" }}>{imgMatch[1]}</div>}
        </div>
      );
    }

    return <p key={i} style={{ marginBottom: "14px" }}>{renderInline(line)}</p>;
  };

  const renderInline = (text: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
      const boldIdx = remaining.indexOf("**");
      if (boldIdx !== -1) {
        const endBold = remaining.indexOf("**", boldIdx + 2);
        if (endBold !== -1) {
          if (boldIdx > 0) parts.push(remaining.substring(0, boldIdx));
          parts.push(<strong key={key++}>{remaining.substring(boldIdx + 2, endBold)}</strong>);
          remaining = remaining.substring(endBold + 2);
          continue;
        }
      }
      const linkMatch = remaining.match(/\[([^\]]+)\]\(([^)]+)\)/);
      if (linkMatch && linkMatch.index !== undefined) {
        if (linkMatch.index > 0) parts.push(remaining.substring(0, linkMatch.index));
        parts.push(<a key={key++} href={linkMatch[2]} target="_blank" rel="noopener noreferrer" style={{ color: "#0B6B5B", fontWeight: 600 }}>{linkMatch[1]}</a>);
        remaining = remaining.substring(linkMatch.index + linkMatch[0].length);
        continue;
      }
      const codeMatch = remaining.match(/`([^`]+)`/);
      if (codeMatch && codeMatch.index !== undefined) {
        if (codeMatch.index > 0) parts.push(remaining.substring(0, codeMatch.index));
        parts.push(<code key={key++} style={{ background: "#EFECE4", padding: "2px 6px", borderRadius: "0", fontSize: "0.9em", fontFamily: "monospace" }}>{codeMatch[1]}</code>);
        remaining = remaining.substring(codeMatch.index + codeMatch[0].length);
        continue;
      }
      const italicMatch = remaining.match(/\*([^*]+)\*/);
      if (italicMatch && italicMatch.index !== undefined) {
        if (italicMatch.index > 0) parts.push(remaining.substring(0, italicMatch.index));
        parts.push(<em key={key++}>{italicMatch[1]}</em>);
        remaining = remaining.substring(italicMatch.index + italicMatch[0].length);
        continue;
      }
      parts.push(remaining);
      break;
    }
    return parts.length === 1 ? parts[0] : <>{parts}</>;
  };

  return (
    <div>
      <header style={{ background: "#0E1621", position: "sticky", top: 0, zIndex: 50, borderBottom: "1px solid #24303F" }}>
        <style dangerouslySetInnerHTML={{ __html: `
          .cs-toolbar-btn { transition: background .12s, border-color .12s; }
          .cs-toolbar-btn:hover { background: #EFECE4 !important; }
          
          .cs-spinner {
            width: 13px; height: 13px; border-radius: 50%;
            border: 2px solid rgba(11,107,91,.25); border-top-color: #0B6B5B;
            animation: cs-spin .7s linear infinite; display: inline-block;
          }
          @keyframes cs-spin { to { transform: rotate(360deg); } }
          .cs-lib-item { transition: border-color .15s; }
          .cs-lib-item:hover { border-color: #0E1621 !important; }
          @keyframes cs-toast-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes cs-modal-in { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: scale(1); } }
          @keyframes cs-overlay-in { from { opacity: 0; } to { opacity: 1; } }
        `}} />
        <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", height: "60px" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "0", background: "transparent", border: "1px solid rgba(255,255,255,.35)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 400, fontSize: "16px", fontFamily: "var(--serif)" }}>Y</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "13px", lineHeight: 1.2, color: "#fff", fontFamily: "var(--serif)" }}>YuvarajAI CMS</div>
              <div className="mono" style={{ fontSize: "10px", color: "#A3ACB8", letterSpacing: "0.03em" }}>ARCHITECTURE PUBLISHING</div>
            </div>
          </Link>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <span className="mono" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.08em", padding: "4px 10px", borderRadius: "0", background: editingId ? "rgba(255,176,32,.15)" : "rgba(255,255,255,.1)", color: editingId ? "#FFB020" : "#8A8F98", border: editingId ? "1px solid rgba(255,176,32,.3)" : "1px solid rgba(255,255,255,.15)" }}>
              {editingId ? "EDITING" : "NEW"}
            </span>
            {view === "editor" && (
              <button onClick={() => setPreview(!preview)} style={{ fontSize: "12px", padding: "8px 14px", fontWeight: 600, borderRadius: "0", border: "1px solid rgba(255,255,255,.2)", background: "rgba(255,255,255,.06)", color: "#fff", cursor: "pointer", fontFamily: "inherit" }}>
                {preview ? "\u270E Edit" : "\uD83D\uDC41 Preview"}
              </button>
            )}
            <button onClick={() => handleSave("DRAFT")} disabled={saving} style={{ fontSize: "12px", padding: "8px 14px", fontWeight: 600, borderRadius: "0", border: "1px solid rgba(255,255,255,.2)", background: "rgba(255,255,255,.06)", color: "#fff", cursor: "pointer", fontFamily: "inherit" }}>Save draft</button>
            <button onClick={() => handleSave("PUBLISHED")} disabled={saving} style={{ fontSize: "12px", padding: "8px 16px", fontWeight: 700, borderRadius: "0", border: "none", background: "#F7F5F0", color: "#0E1621", cursor: "pointer", fontFamily: "inherit" }}>
              {saving ? "Saving..." : "Publish \u2192"}
            </button>
          </div>
        </div>
      </header>

      <div style={{
        display: "grid", gridTemplateColumns: "208px 1fr 272px", gap: 0,
        borderTop: "1px solid #D8D3C8", minHeight: "calc(100vh - 60px)",
        background: "#F7F5F0",
              }}>
        {/* LEFT SIDEBAR */}
        <aside style={{ background: "#fff", borderRight: "1px solid #D8D3C8", padding: "20px 14px" }}>
          <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#8A8F98", padding: "14px 10px 6px" }}>Create</div>
          <div onClick={handleNew} style={{
            display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "0",
            fontSize: "13px", fontWeight: 600, cursor: "pointer", marginBottom: "2px",
            transition: "background .3s ease, color .3s ease",
            color: view === "editor" && !editingId ? "#fff" : "#5E6672",
            background: view === "editor" && !editingId ? pillarColors[content.pillar] : "transparent",
          }}>
            &#9998; New Article
          </div>
          <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#8A8F98", padding: "20px 10px 6px" }}>Library</div>
          <div onClick={() => { setView("library"); fetchLibrary(); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 10px", borderRadius: "0", fontSize: "13px", fontWeight: view === "library" ? 600 : 500, color: view === "library" ? "#0E1621" : "#5E6672", background: view === "library" ? "#EFECE4" : "transparent", cursor: "pointer" }}>
            <span>All Content</span>
            <span style={{ fontSize: "11px", color: "#8A8F98", fontWeight: 600 }}>{library.length}</span>
          </div>
          <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#8A8F98", padding: "20px 10px 6px" }}>Topic Hubs</div>
          {Object.keys(pillarLabels).map((p) => (
            <div key={p} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "6px 10px", fontSize: "13px", color: "#5E6672", cursor: "pointer" }}>
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: pillarColors[p] }} />
              {pillarLabels[p]}
            </div>
          ))}
        </aside>

        {/* CENTER */}
        <main style={{ padding: "22px 28px", overflowY: "auto", display: "flex", flexDirection: "column", minHeight: "calc(100vh - 60px)" }}>
          {view === "library" ? (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h2 style={{ fontSize: "20px", fontWeight: 500 }}>All Content</h2>
                <button onClick={handleNew} className="btn btn-pri" style={{ fontSize: "12px", padding: "8px 16px" }}>+ New Article</button>
              </div>
              {library.length === 0 ? (
                <div style={{ textAlign: "center", padding: "64px 0", color: "#8A8F98" }}>
                  <div style={{ fontSize: "34px", marginBottom: "14px", opacity: 0.4 }}>&#9998;</div>
                  <div style={{ fontWeight: 700, fontSize: "15px", color: "#3A4350", marginBottom: "6px" }}>Nothing published yet</div>
                  <div style={{ fontSize: "13px" }}>Start your first article from the left sidebar.</div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {library.map((item) => (
                    <div key={item.id} className="card cs-lib-item" style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: "16px" }}>
                      <div style={{ width: "52px", height: "52px", borderRadius: "0", background: pillarBgs[item.pillar] || "#EFECE4", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 700, color: pillarColors[item.pillar] || "#5E6672", flexShrink: 0, overflow: "hidden" }}>
                        {item.coverImage ? (
                          <img src={item.coverImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          item.format.charAt(0)
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: "14px", fontWeight: 700, lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</div>
                        <div style={{ fontSize: "11.5px", color: "#8A8F98", marginTop: "3px", display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                          <span style={{ padding: "1px 6px", borderRadius: "0", background: pillarBgs[item.pillar], color: pillarColors[item.pillar], fontWeight: 700, fontSize: "10px" }}>{item.pillar}</span>
                          <span>{item.format.toLowerCase()}</span>
                          <span>{item.source.toLowerCase()}</span>
                          <span style={{ padding: "1px 6px", borderRadius: "0", background: item.status === "PUBLISHED" ? "#E9FAF3" : "#EFECE4", color: item.status === "PUBLISHED" ? "#047857" : "#5E6672", fontWeight: 600, fontSize: "10px", textTransform: "uppercase" }}>{item.status}</span>
                          {item.publishedAt && (
                            <span>{new Date(item.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                          )}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                        <a href={"/" + item.slug} target="_blank" rel="noopener noreferrer" style={{ fontSize: "12px", fontWeight: 600, color: "#5E6672", padding: "6px 12px", borderRadius: "0", border: "1px solid #D8D3C8", background: "#fff", textDecoration: "none" }}>View</a>
                        <button onClick={() => handleEdit(item)} style={{ fontSize: "12px", fontWeight: 600, color: "#0B6B5B", padding: "6px 12px", borderRadius: "0", border: "1px solid #C7D7FE", background: "#E3EFEB", cursor: "pointer", fontFamily: "inherit" }}>Edit</button>
                        <button onClick={() => setConfirmDeleteId(item.id)} style={{ fontSize: "12px", fontWeight: 600, color: "#EF4444", padding: "6px 12px", borderRadius: "0", border: "1px solid #FECACA", background: "#FEF2F2", cursor: "pointer", fontFamily: "inherit" }}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
              <div style={{ fontSize: "12.5px", color: "#5E6672", marginBottom: "16px" }}>
                Content Studio / <b>{editingId ? "Edit Article" : "New Article"}</b>
              </div>
              {preview ? (
                <div className="card" style={{ padding: "32px 36px", maxWidth: "780px" }}>
                  <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                    <span style={{ padding: "3px 10px", borderRadius: "0", background: pillarBgs[content.pillar], color: pillarColors[content.pillar], fontSize: "11px", fontWeight: 700 }}>{content.pillar}</span>
                    <span style={{ fontSize: "11px", color: "#8A8F98", padding: "3px 8px", border: "1px solid #D8D3C8", borderRadius: "0" }}>{content.format}</span>
                    <span style={{ fontSize: "11px", color: "#8A8F98", padding: "3px 8px", border: "1px solid #D8D3C8", borderRadius: "0" }}>{content.publishDate}</span>
                  </div>
                  <h1 style={{ fontSize: "32px", fontWeight: 500, letterSpacing: "-0.02em", marginBottom: "20px", lineHeight: 1.2 }}>{content.title || "Untitled"}</h1>
                  <div style={{ fontSize: "15px", lineHeight: 1.8, color: "#3A4350" }}>
                    {content.body.split("\n").map((line, i) => renderPreviewLine(line, i))}
                  </div>
                </div>
              ) : (
                <div className="card" style={{
                  padding: "0", display: "flex", flexDirection: "column", flex: 1, minHeight: 0,
                  overflow: "hidden", position: "relative",
                }}>
                  {/* Brand accent bar — tints toward the selected pillar's color */}
                  <div style={{
                    height: "3px", flexShrink: 0, transition: "background .35s ease",
                    background: pillarColors[content.pillar],
                  }} />

                  <div style={{ padding: "26px 32px 20px", flexShrink: 0 }}>
                    <input type="text" value={content.title} onChange={(e) => setContent({ ...content, title: e.target.value })} placeholder="Article title..." style={{ fontSize: "30px", fontWeight: 400, letterSpacing: "-0.01em", border: "none", outline: "none", width: "100%", fontFamily: "var(--serif)", color: "#0E1621", marginBottom: "6px", background: "transparent" }} />
                    <div style={{ fontSize: "12px", color: "#8A8F98", marginBottom: "18px" }}>
                      Will appear in the <b style={{ color: pillarColors[content.pillar] }}>{pillarLabels[content.pillar]}</b> hub automatically
                    </div>

                    <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", alignItems: "center" }}>
                      {toolbarButtons.map((t) => (
                        <button
                          key={t.cmd}
                          onClick={() => insertMarkdown(t.cmd)}
                          className="cs-toolbar-btn"
                          style={{ fontSize: "12px", fontWeight: 600, color: "#3A4350", padding: "6px 12px", borderRadius: "0", background: "#F7F5F0", border: "1px solid #D8D3C8", cursor: "pointer", fontFamily: "inherit" }}
                        >
                          {t.label}
                        </button>
                      ))}
                      <span style={{ width: "1px", height: "20px", background: "#D8D3C8", margin: "0 4px" }} />
                      {specialButtons.map((t) => (
                        <button
                          key={t.cmd}
                          onClick={() => insertMarkdown(t.cmd)}
                          className="cs-toolbar-btn"
                          style={{
                            fontSize: "12px", fontWeight: 700, color: pillarColors[content.pillar],
                            padding: "6px 12px", borderRadius: "0", background: pillarBgs[content.pillar],
                            border: `1px solid ${pillarColors[content.pillar]}40`, cursor: "pointer", fontFamily: "inherit",
                            transition: "background .3s ease, color .3s ease, border-color .3s ease",
                          }}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <input type="file" id="image-upload" accept="image/*" style={{ display: "none" }} onChange={handleImageUpload} />
                    {uploading && (
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", background: "#EFECE4", borderRadius: "0", marginTop: "12px", fontSize: "12.5px", color: "#0B6B5B", fontWeight: 600 }}>
                        <span className="cs-spinner" />
                        Optimizing &amp; uploading image&hellip;
                      </div>
                    )}
                  </div>

                  {/* Drop zone wraps the textarea — drag an image straight onto it */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}
                  >
                    {isDraggingImage && (
                      <div style={{
                        position: "absolute", inset: "8px", zIndex: 5, borderRadius: "0",
                        border: `2px dashed ${pillarColors[content.pillar]}`,
                        background: pillarBgs[content.pillar], opacity: 0.92,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        pointerEvents: "none",
                      }}>
                        <div style={{ textAlign: "center", color: pillarColors[content.pillar] }}>
                          <div style={{ fontSize: "28px", marginBottom: "6px" }}>&#128247;</div>
                          <div style={{ fontSize: "14px", fontWeight: 700 }}>Drop image to upload</div>
                        </div>
                      </div>
                    )}
                    <textarea
                      id="editor-body"
                      value={content.body}
                      onChange={(e) => setContent({ ...content, body: e.target.value })}
                      placeholder={"Write in markdown...\n\n# Heading\n## Subheading\n**bold** *italic*\n- bullet points\n> blockquote\n\nDrag an image in, or click Upload Image / YouTube Embed in the toolbar."}
                      style={{
                        fontSize: "16px", color: "#1F2937", lineHeight: 1.9, border: "none", outline: "none",
                        width: "100%", fontFamily: "inherit", flex: 1, minHeight: "50vh", resize: "none",
                        background: "transparent", padding: "4px 32px 24px",
                      }}
                    />
                  </div>

                  {/* Live word count / reading time footer */}
                  <div style={{
                    flexShrink: 0, display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "10px 32px", borderTop: "1px solid #F0F2F5", background: "#FAFBFC",
                    fontSize: "11.5px", color: "#8A8F98",
                  }}>
                    <span>
                      {content.body.trim().split(/\s+/).filter(Boolean).length} words
                      {"  \u00B7  "}
                      ~{Math.max(1, Math.round(content.body.trim().split(/\s+/).filter(Boolean).length / 200))} min read
                    </span>
                    <span>Markdown supported</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        {/* RIGHT PANEL */}
        <aside style={{ background: "#fff", borderLeft: "1px solid #D8D3C8", padding: "20px 18px", overflowY: "auto" }}>
          <div style={{ display: "flex", gap: "4px", background: "#F7F5F0", border: "1px solid #D8D3C8", borderRadius: "0", padding: "3px", marginBottom: "18px" }}>
            {(["publish", "sources"] as const).map((tab) => (
              <span key={tab} onClick={() => setActiveTab(tab)} style={{ flex: 1, textAlign: "center", fontSize: "11.5px", fontWeight: 600, color: activeTab === tab ? "#0E1621" : "#5E6672", padding: "6px 0", borderRadius: "0", background: activeTab === tab ? "#fff" : "transparent", boxShadow: activeTab === tab ? "0 1px 2px rgba(16,24,40,.06)" : "none", cursor: "pointer", textTransform: "capitalize" }}>{tab}</span>
            ))}
          </div>
          {activeTab === "publish" ? (
            <div>
              {/* Format */}
              <div style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "10.5px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8A8F98", marginBottom: "6px" }}>Format</div>
                <select value={content.format} onChange={(e) => setContent({ ...content, format: e.target.value })} style={{ width: "100%", border: "1px solid #D8D3C8", borderRadius: "0", padding: "9px 12px", fontSize: "12.5px", fontWeight: 500, background: "#fff", fontFamily: "inherit" }}>
                  <option value="ARTICLE">Article</option>
                  <option value="VIDEO">Video</option>
                  <option value="NOTE">Note</option>
                  <option value="DIAGRAM">Diagram</option>
                  <option value="RESEARCH">Research</option>
                </select>
              </div>

              {/* Topic Hub */}
              <div style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "10.5px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8A8F98", marginBottom: "6px" }}>Topic Hub <span style={{ color: "#EF4444" }}>*</span></div>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {Object.keys(pillarColors).map((p) => (
                    <div key={p} onClick={() => setContent({ ...content, pillar: p })} style={{ padding: "4px 12px", borderRadius: "0", background: content.pillar === p ? pillarBgs[p] : "#fff", border: content.pillar === p ? `2px solid ${pillarColors[p]}` : "1px solid #D8D3C8", fontSize: "11px", fontWeight: 700, color: content.pillar === p ? pillarColors[p] : "#5E6672", cursor: "pointer" }}>
                      {p} &mdash; {pillarLabels[p]}
                    </div>
                  ))}
                </div>
              </div>

              {/* Cover Image */}
              <div style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "10.5px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8A8F98", marginBottom: "6px" }}>Cover Image <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></div>

                {content.coverImage ? (
                  <div style={{ marginBottom: "8px" }}>
                    <div style={{ position: "relative", borderRadius: "0", overflow: "hidden", border: "1px solid #D8D3C8", aspectRatio: "16/9", background: "#F7F5F0" }}>
                      <img src={content.coverImage} alt="Cover preview" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    </div>
                    <button
                      type="button"
                      onClick={() => setContent({ ...content, coverImage: "" })}
                      style={{ marginTop: "6px", fontSize: "11px", fontWeight: 600, color: "#DC2626", background: "none", border: "none", cursor: "pointer", padding: 0 }}
                    >
                      Remove cover image
                    </button>
                  </div>
                ) : (
                  <>
                    <input type="file" id="cover-image-upload" accept="image/*" style={{ display: "none" }} onChange={handleCoverImageUpload} />
                    <label
                      htmlFor="cover-image-upload"
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                        width: "100%", border: "1px dashed #D8D3C8", borderRadius: "0", padding: "18px 12px",
                        fontSize: "12.5px", fontWeight: 600, color: coverUploading ? "#8A8F98" : "#0B6B5B",
                        background: "#F7F5F0", cursor: coverUploading ? "default" : "pointer",
                      }}
                    >
                      {coverUploading ? "Uploading..." : "\uD83D\uDCF7 Upload cover image"}
                    </label>
                  </>
                )}

                <div style={{ fontSize: "10.5px", color: "#8A8F98", marginTop: "5px", lineHeight: 1.5 }}>
                  Uploads directly to storage &mdash; leave blank to use the topic hub&rsquo;s default image.
                </div>
              </div>

              {/* Status */}
              <div style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "10.5px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8A8F98", marginBottom: "6px" }}>Status</div>
                <select value={content.status} onChange={(e) => setContent({ ...content, status: e.target.value })} style={{ width: "100%", border: "1px solid #D8D3C8", borderRadius: "0", padding: "9px 12px", fontSize: "12.5px", fontWeight: 500, background: "#fff", fontFamily: "inherit" }}>
                  <option value="DRAFT">Draft</option>
                  <option value="WORKING">Working</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </div>

              {/* Publish Date */}
              <div style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "10.5px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8A8F98", marginBottom: "6px" }}>Publish Date</div>
                <input
                  type="date"
                  value={content.publishDate}
                  onChange={(e) => setContent({ ...content, publishDate: e.target.value })}
                  style={{ width: "100%", border: "1px solid #D8D3C8", borderRadius: "0", padding: "9px 12px", fontSize: "12.5px", fontWeight: 500, background: "#fff", fontFamily: "inherit" }}
                />
              </div>

              {/* Markdown Tips */}
              <div style={{ marginTop: "24px", padding: "14px", background: "#F7F5F0", borderRadius: "0", border: "1px solid #D8D3C8" }}>
                <div style={{ fontSize: "10.5px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8A8F98", marginBottom: "8px" }}>Markdown Tips</div>
                <div style={{ fontSize: "11.5px", color: "#5E6672", lineHeight: 1.7 }}>
                  <div><code style={{ background: "#D8D3C8", padding: "1px 4px", borderRadius: "0", fontSize: "10px" }}>**bold**</code> for <strong>bold</strong></div>
                  <div><code style={{ background: "#D8D3C8", padding: "1px 4px", borderRadius: "0", fontSize: "10px" }}>*italic*</code> for <em>italic</em></div>
                  <div><code style={{ background: "#D8D3C8", padding: "1px 4px", borderRadius: "0", fontSize: "10px" }}># Heading</code> for headings</div>
                  <div><code style={{ background: "#D8D3C8", padding: "1px 4px", borderRadius: "0", fontSize: "10px" }}>- item</code> for bullets</div>
                  <div><code style={{ background: "#D8D3C8", padding: "1px 4px", borderRadius: "0", fontSize: "10px" }}>[text](url)</code> for links</div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ padding: "10px 0", color: "#5E6672", fontSize: "13px" }}>
              <p style={{ marginBottom: "12px" }}>Use <strong>Upload Image</strong> to add images from your computer.</p>
              <p style={{ marginBottom: "12px" }}>Use <strong>YouTube Embed</strong> to paste a YouTube URL.</p>
              <p>Use <strong>Link</strong> to add clickable links.</p>
            </div>
          )}
        </aside>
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