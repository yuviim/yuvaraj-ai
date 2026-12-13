"use client";
import React, { useState } from "react";

// YouTube has no maxres thumbnail for some videos, so fall back to the smaller one.
export function VideoThumb({ cover, ytId, tint }: { cover?: string | null; ytId?: string | null; tint: string }) {
  const yt = ytId ? [`https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`, `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`] : [];
  const sources = cover ? [cover, ...yt] : yt;
  const [i, setI] = useState(0);
  return (
    <div style={{ width: "100%", aspectRatio: "16 / 9", background: tint, overflow: "hidden" }}>
      {sources[i] && (
        <img src={sources[i]} alt="" onError={() => setI((n) => n + 1)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      )}
    </div>
  );
}
