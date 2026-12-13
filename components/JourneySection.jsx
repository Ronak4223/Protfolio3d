"use client";
import { useRef, useState } from "react";
import ScrollScene from "./ScrollScene";
import FrameSequence from "./FrameSequence";

// Page 2 — the pinned cinematic walk. The scene's smoothed progress drives the canvas imperatively (no per-frame React state).
export default function JourneySection() {
  const seq = useRef(null);
  const [loading, setLoading] = useState(0);
  return (
    <ScrollScene loading={loading} onProgress={(p) => seq.current?.update(p)}>
      <FrameSequence ref={seq} onLoadProgress={setLoading} />
    </ScrollScene>
  );
}
