"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { loadPageFont } from "@/lib/fontLoader";
import { FRAME_BLEED, FRAME_PADDING } from "@/lib/pageFrame";
import { openingLayout } from "@/lib/openingFrame";
import { getFrameImage, peekFrameImage } from "@/lib/frameImage";

/**
 * Draws the border round a Mushaf page and keeps its lines inside it.
 * Pages 1 and 2 (ornate) get a framed circle with the surah name above it.
 * Frame and text stay hidden until the page fonts are ready, so they appear together.
 */
export default function PageFrame({ pageNumber, title, children }: {
  pageNumber: number;
  title?: React.ReactNode;
  children: React.ReactNode;
}) {
  const ornate = pageNumber <= 2;
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [fontsReady, setFontsReady] = useState(false);

  const layout = useMemo(() => (ornate && size.w ? openingLayout(size.w, size.h) : null), [ornate, size.w, size.h]);
  const [drawn, setDrawn] = useState<{ key: string; url: string } | null>(null);
  const sizeKey = `${size.w}x${size.h}`;
  const image = size.w ? peekFrameImage(size.w, size.h, ornate) ?? (drawn?.key === sizeKey ? drawn.url : undefined) : undefined;

  useEffect(() => {
    if (!size.w) return;
    let cancelled = false;
    getFrameImage(size.w, size.h, ornate)
      .then((url) => { if (!cancelled) setDrawn({ key: `${size.w}x${size.h}`, url }); })
      .catch((err) => console.error("Failed to draw the page frame:", err));
    return () => { cancelled = true; };
  }, [size.w, size.h, ornate]);

  useEffect(() => {
    let cancelled = false;
    const show = () => { if (!cancelled) setFontsReady(true); };
    Promise.all([
      loadPageFont(pageNumber),
      document.fonts.load("32px QuranCommon", "header"),
      document.fonts.load("32px surah-name-v2"),
    ])
      .then(() => document.fonts.ready)
      .then(show, show); // never leave the page blank if a font fails
    return () => { cancelled = true; };
  }, [pageNumber]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      if (box.clientWidth) setSize({ w: box.clientWidth, h: box.clientHeight }); // 0 = hidden page slot
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // Scale the text down only if a line does not fit inside the frame.
  // offsetWidth ignores transforms, so measuring is not affected by the current scale.
  // Applied before the browser paints, so the text never visibly changes size.
  useLayoutEffect(() => {
    const text = textRef.current;
    if (!text || !size.w) return;
    const lines = Array.from(text.querySelectorAll<HTMLElement>("[data-line]"));
    let next = 1;
    lines.forEach((line, i) => {
      // The bismillah sits in a full-width box, so measure its text instead.
      const measured = line.querySelector("[data-measure]");
      const items = measured ? [measured] : Array.from(line.children);
      const width = items.reduce((sum, el) => sum + (el as HTMLElement).offsetWidth, 0);
      if (!width) return;
      if (layout) {
        // Inside the oval each line has its own limit, set by its distance from the centre.
        const rowHeight = line.offsetHeight;
        const fromCentre = Math.abs(i - (lines.length - 1) / 2) * rowHeight + rowHeight * 0.3;
        next = Math.min(next, 1 / Math.hypot(width / (2 * (layout.radius - 4)), fromCentre / (layout.radius - 4)));
      } else if (width > line.clientWidth) {
        next = Math.min(next, (line.clientWidth / width) * 0.985);
      }
    });
    text.style.transform = next < 1 ? `scale(${next})` : "";
  }, [size.w, size.h, layout, fontsReady]);

  const textStyle: React.CSSProperties = layout
    ? {
        padding: `${size.h / 2 - layout.radius}px ${size.w / 2 - layout.radius}px`,
        ["--opening-row" as string]: `${Math.min(36, (layout.radius * 1.6) / 7)}px`,
      }
    : { padding: FRAME_PADDING };

  return (
    <div ref={boxRef} className="relative z-10 flex-1 min-h-0 mx-1 lg:mx-6 select-none">
      <div className="absolute inset-0" style={{ visibility: fontsReady && image ? "visible" : "hidden" }}>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element -- a blob drawn on the device
          <img
            src={image}
            alt=""
            decoding="sync"
            draggable={false}
            className="absolute max-w-none pointer-events-none"
            style={{ left: -FRAME_BLEED, top: -FRAME_BLEED, width: size.w + 2 * FRAME_BLEED, height: size.h + 2 * FRAME_BLEED }}
          />
        )}
        <div ref={textRef} className="relative w-full h-full" style={textStyle}>
          {children}
        </div>
        {layout && (
          <div
            className="absolute flex items-center justify-center pointer-events-none"
            style={{ left: layout.title.x, top: layout.title.y, width: layout.title.width, height: layout.title.height, fontSize: Math.min(34, layout.title.height * 0.85) }}
          >
            {title}
          </div>
        )}
      </div>
    </div>
  );
}
