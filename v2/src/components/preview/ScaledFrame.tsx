"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Renders children at a fixed design size (e.g. 1280×820) and scales them
 * down to the space available: to the container's width ("width"), or to fit
 * inside it, centered ("contain"). Nothing shows until the first measure, so
 * there's no flash of an unscaled screen.
 */
export function ScaledFrame({
  width,
  height,
  fit = "width",
  className = "",
  children,
}: {
  width: number;
  height: number;
  fit?: "width" | "contain";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      setScale(fit === "contain" ? Math.min(w / width, h / height) : w / width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, height, fit]);

  return (
    <div
      ref={ref}
      className={`flex items-center justify-center ${className}`}
      style={fit === "width" ? { height: height * scale } : undefined}
    >
      <div className="relative shrink-0 overflow-hidden" style={{ width: width * scale, height: height * scale }}>
        <div className="absolute top-0 left-0 origin-top-left" style={{ width, height, transform: `scale(${scale})` }}>
          {scale > 0 && children}
        </div>
      </div>
    </div>
  );
}
