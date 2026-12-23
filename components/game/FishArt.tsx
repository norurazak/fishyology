"use client";

import { useEffect, useRef, useState } from "react";
import { fishCutout } from "@/lib/game-scene";

/**
 * A species' picture with its background removed, or its dark silhouette when `hidden` (a
 * fish not caught yet). A plain fish shape stands in while it loads, or if it can't.
 */
export default function FishArt({ name, hidden = false, className = "" }: { name: string; hidden?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState("");
  const key = `${name}|${hidden}`;
  const ready = drawn === key;

  useEffect(() => {
    let live = true;
    fishCutout(name).then((cut) => {
      const canvas = ref.current;
      if (!live || !cut || !canvas) return;
      const src = hidden ? cut.shade : cut.art;
      canvas.width = src.width;
      canvas.height = src.height;
      canvas.getContext("2d")!.drawImage(src, 0, 0);
      setDrawn(key);
    });
    return () => { live = false; };
  }, [name, hidden, key]);

  return (
    <span aria-hidden="true" className={`relative block ${className}`}>
      <svg
        viewBox="0 -0.24 1 0.48"
        className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${ready ? "opacity-0" : hidden ? "opacity-70" : "opacity-30"}`}
        fill={hidden ? "#062033" : "#4DD0E1"}
      >
        <path d="M0 0C.12 -.13 .32 -.2 .52 -.14L.6 -.19L.64 -.1C.72 -.06 .78 -.03 .84 -.02L1 -.17L.94 0L1 .17L.84 .02C.76 .05 .68 .09 .6 .11L.55 .18L.48 .13C.3 .17 .12 .12 0 0Z" />
      </svg>
      <canvas ref={ref} className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`} />
    </span>
  );
}
