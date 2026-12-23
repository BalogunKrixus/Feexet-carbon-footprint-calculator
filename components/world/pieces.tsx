"use client";

/** Building blocks for the miniature worlds: ground positions, objects, smoke and light. */
import type { ReactNode } from "react";
import { SIZES, type Cutout } from "./sizes";

export const ART = "/art/";
const NIGHT = new Set<Cutout>(["i-gen1", "i-gen2", "i-gen3", "i-jerry", "i-drum", "i-tank", "i-chair", "i-chair2"]);

/**
 * Where a point on the ground lands in the picture. Every model is drawn from the same
 * angle with parallel lines, so one formula places anything on any of them at true scale.
 * u runs from the back corner to the right corner, v from the back corner to the left one.
 */
export const ground = (u: number, v: number): [number, number] => [624 + 601 * u - 598 * v, 410 + 374 * (u + v)];

export function At({ x = 0, y = 0, s = 1, children }: { x?: number; y?: number; s?: number; children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;
}
export function On({ u, v, children }: { u: number; v: number; children: ReactNode }) {
  const [x, y] = ground(u, v);
  return <At x={x} y={y}>{children}</At>;
}

/** An object standing on y = 0, centred on x = 0, `h` units tall. */
export function Cut({ n, h, night, flip, shadow = 0.5 }: { n: Cutout; h: number; night?: boolean; flip?: boolean; shadow?: number }) {
  const [pw, ph] = SIZES[n], w = (pw / ph) * h, src = `${ART}${n}${night && NIGHT.has(n) ? "-n" : ""}.webp`;
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      {shadow > 0 && <ellipse cx={(flip ? -1 : 1) * w * 0.12} cy={-w * 0.17} rx={w * 0.6} ry={w * 0.25} fill="url(#gp-shadow)" opacity={shadow} />}
      <image href={src} x={-w / 2} y={-h} width={w} height={h} />
    </g>
  );
}

/** Soft fumes that rise, spread and thin out. */
export function Smoke({ n = 4, dark = 0.5, s = 1, tint = "grey" }: { n?: number; dark?: number; s?: number; tint?: "grey" | "steam" | "warm" | "night" }) {
  const secs = tint === "steam" ? 4.5 : 7;
  return (
    <g transform={`scale(${s})`} pointerEvents="none">
      {Array.from({ length: n }, (_, i) => (
        <g key={i} className="gp-smoke" style={{ animationDuration: `${secs}s`, animationDelay: `${(-i * secs) / n}s` }}><image href={`${ART}smoke-${tint}${i % 3}.webp`} x={-150} y={-150} width={300} height={300} opacity={Math.min(1, dark)} /></g>
      ))}
    </g>
  );
}

export function Glow({ r = 200, c = "fire", o = 1 }: { r?: number; c?: "fire" | "blue"; o?: number }) {
  return <g opacity={o} style={{ mixBlendMode: "screen" }} pointerEvents="none"><circle r={r} fill={`url(#gp-glow-${c})`} className="gp-flicker" /></g>;
}

export function Defs() {
  const g = (id: string, a: string, b: string) => <radialGradient id={id}><stop offset="0" stopColor={a} stopOpacity={0.95} /><stop offset=".35" stopColor={b} stopOpacity={0.5} /><stop offset="1" stopColor={b} stopOpacity={0} /></radialGradient>;
  return (
    <defs>
      <radialGradient id="gp-shadow"><stop offset="0" stopColor="#1C0B05" /><stop offset=".55" stopColor="#1C0B05" stopOpacity={0.7} /><stop offset="1" stopColor="#1C0B05" stopOpacity={0} /></radialGradient>
      {g("gp-glow-fire", "#FFD27A", "#FF7A1F")}{g("gp-glow-blue", "#BFE6FF", "#2E8BFF")}
    </defs>
  );
}
