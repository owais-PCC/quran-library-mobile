"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FRAME_PADDING, pageFrameSvg } from "@/lib/pageFrame";

/** Draws the border round a Mushaf page and keeps its lines inside it. */
export default function PageFrame({ ornate, children }: { ornate: boolean; children: React.ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [fit, setFit] = useState(1);

  useEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;

    // Scale the text down only if a line is wider than the space inside the frame.
    // offsetWidth ignores transforms, so measuring is not affected by the current scale.
    const measure = () => {
      if (!box.clientWidth) return; // hidden page slot
      setSize({ w: box.clientWidth, h: box.clientHeight });
      let next = 1;
      text.querySelectorAll<HTMLElement>("[data-line]").forEach((line) => {
        const needed = Array.from(line.children).reduce((sum, el) => sum + (el as HTMLElement).offsetWidth, 0);
        if (needed > line.clientWidth) next = Math.min(next, (line.clientWidth / needed) * 0.985);
      });
      setFit(next);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(box);
    // Page fonts arrive after the first layout.
    document.fonts.addEventListener("loadingdone", measure);
    document.fonts.ready.then(measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, []);

  const svg = useMemo(() => (size.w ? pageFrameSvg(size.w, size.h, ornate) : ""), [size.w, size.h, ornate]);

  return (
    <div ref={boxRef} className="relative z-10 flex-1 min-h-0 mx-1 lg:mx-6 select-none">
      <div className="absolute inset-0 pointer-events-none" dangerouslySetInnerHTML={{ __html: svg }} />
      <div
        ref={textRef}
        className="relative w-full h-full"
        style={{ padding: ornate ? FRAME_PADDING.ornate : FRAME_PADDING.plain, transform: fit < 1 ? `scale(${fit})` : undefined }}
      >
        {children}
      </div>
    </div>
  );
}
