"use client";

import { motion } from "framer-motion";
import type { FabricShape } from "@/lib/textile/formulas";

/**
 * Visual fabric area diagram — renders a scaled preview of the fabric
 * swatch with length & width labels. Supports rectangular & tubular shapes.
 */
export function AreaDiagram({
  lengthM,
  widthM,
  shape,
  labelLength,
  labelWidth,
}: {
  lengthM: number;
  widthM: number;
  shape: FabricShape;
  labelLength: string;
  labelWidth: string;
}) {
  // Scale to fit a ~180×120 box while preserving aspect ratio
  const maxW = 180;
  const maxH = 110;
  const ratio = lengthM > 0 && widthM > 0 ? lengthM / widthM : 1.6;
  let w: number, h: number;
  if (ratio >= maxW / maxH) {
    w = maxW;
    h = maxW / ratio;
  } else {
    h = maxH;
    w = maxH * ratio;
  }
  w = Math.max(24, Math.min(w, maxW));
  h = Math.max(20, Math.min(h, maxH));

  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border bg-muted/30 p-4">
      <div className="relative" style={{ width: maxW + 40, height: maxH + 40 }}>
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${maxW + 40} ${maxH + 40}`}
          className="overflow-visible"
        >
          {/* width guide */}
          <line
            x1={(maxW - w) / 2 + 20}
            y1={(maxH - h) / 2 + h + 8}
            x2={(maxW - w) / 2 + w + 20}
            y2={(maxH - h) / 2 + h + 8}
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="1"
            markerEnd="url(#arr)"
            markerStart="url(#arr)"
          />
          {/* length guide */}
          <line
            x1={(maxW - w) / 2 - 8}
            y1={(maxH - h) / 2 + 20}
            x2={(maxW - w) / 2 - 8}
            y2={(maxH - h) / 2 + h + 20}
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="1"
            markerEnd="url(#arr)"
            markerStart="url(#arr)"
          />
          <defs>
            <marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 z" fill="currentColor" fillOpacity="0.4" />
            </marker>
          </defs>
          {/* fabric body */}
          {shape === "rectangular" ? (
            <motion.rect
              x={(maxW - w) / 2 + 20}
              y={(maxH - h) / 2 + 20}
              width={w}
              height={h}
              rx="2"
              fill="var(--primary)"
              fillOpacity="0.15"
              stroke="var(--primary)"
              strokeWidth="1.5"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              style={{ transformOrigin: "center" }}
            />
          ) : (
            <motion.rect
              x={(maxW - w) / 2 + 20}
              y={(maxH - h) / 2 + 20}
              width={w}
              height={h}
              rx="2"
              fill="var(--primary)"
              fillOpacity="0.15"
              stroke="var(--primary)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              style={{ transformOrigin: "center" }}
            />
          )}
        </svg>
      </div>
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="font-mono">
          {labelLength}: <b className="text-foreground">{lengthM.toFixed(2)} m</b>
        </span>
        <span className="font-mono">
          {labelWidth}: <b className="text-foreground">{widthM.toFixed(2)} m</b>
        </span>
      </div>
    </div>
  );
}
