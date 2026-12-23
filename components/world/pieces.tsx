"use client";

/** Building blocks for the painted scenes: cut-outs, shadows, smoke, light and dust. */
import type { ReactNode } from "react";
import { SIZES, type Cutout } from "./sizes";

export const ART = "/art/";
const NIGHT = new Set<Cutout>(["gen1", "gen2", "gen3", "jerry", "bottle", "drum", "tank", "mum", "dad", "girl"]);

export function At({ x = 0, y = 0, s = 1, children }: { x?: number; y?: number; s?: number; children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;
}

/** A painted object standing on y = 0, centred on x = 0, `h` units tall. */
export function Cut({ n, h, night, shadow = 0.62, wet, opacity }: { n: Cutout; h: number; night?: boolean; shadow?: number; wet?: boolean; opacity?: number }) {
  const [pw, ph] = SIZES[n], w = (pw / ph) * h, src = `${ART}${n}${night && NIGHT.has(n) ? "-n" : ""}.webp`;
  return (
    <g opacity={opacity}>
      {wet && <g transform={`translate(0 ${-h * 0.05}) scale(1 -.72)`} opacity={0.34} style={{ filter: "blur(5px)" }}><image href={src} x={-w / 2} y={-h} width={w} height={h} mask="url(#gp-wet)" /></g>}
      {shadow > 0 && <ellipse cx={w * 0.02} cy={-h * 0.03} rx={w * 0.53} ry={Math.max(9, w * 0.07)} fill="url(#gp-shadow)" opacity={shadow} />}
      <image href={src} x={-w / 2} y={-h} width={w} height={h} />
    </g>
  );
}

/** Soft fumes that rise, spread and thin out. */
export function Smoke({ n = 4, dark = 0.5, s = 1, tint = "grey" }: { n?: number; dark?: number; s?: number; tint?: "grey" | "steam" | "warm" | "night" }) {
  const secs = tint === "steam" ? 4.5 : 7;
  return (
    <g transform={`scale(${s})`} opacity={dark} style={{ filter: { grey: "brightness(.42)", steam: "brightness(1.25)", warm: "brightness(.46) sepia(.25)", night: "brightness(.95) sepia(.12)" }[tint] }}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} className="gp-smoke" style={{ animationDuration: `${secs}s`, animationDelay: `${(-i * secs) / n}s` }}><image href={`${ART}puff${i % 3}.webp`} x={-85} y={-85} width={170} height={170} /></g>
      ))}
    </g>
  );
}

export function Glow({ r = 200, c = "fire", flicker = true, o = 1 }: { r?: number; c?: "fire" | "blue" | "sun"; flicker?: boolean; o?: number }) {
  return <g opacity={o} style={{ mixBlendMode: "screen" }}><circle r={r} fill={`url(#gp-glow-${c})`} className={flicker ? "gp-flicker" : undefined} /></g>;
}

/** Slanting light and floating dust, so still air never looks still. */
export function Air({ beams = true, seed = 1 }: { beams?: boolean; seed?: number }) {
  return (
    <g pointerEvents="none">
      {beams && <g style={{ mixBlendMode: "soft-light" }}>{[0, 1, 2].map((i) => <path key={i} className="gp-beam" style={{ animationDelay: `${-i * 3.1}s` }} d={`M${760 + i * 210} -80L${900 + i * 210} -80L${520 + i * 210} 1080L${240 + i * 230} 1080Z`} fill="url(#gp-beam)" />)}</g>}
      {Array.from({ length: 16 }, (_, i) => { const x = (i * 197 + seed * 91) % 1500, y = 220 + ((i * 131 + seed * 57) % 640); return <circle key={i} className="gp-mote" cx={x} cy={y} r={1.6 + (i % 3) * 0.9} fill="#FFF1C9" style={{ animationDelay: `${-i * 1.3}s`, animationDuration: `${9 + (i % 5) * 2}s` }} />; })}
    </g>
  );
}

export function Defs() {
  const g = (id: string, a: string, b: string) => <radialGradient id={id}><stop offset="0" stopColor={a} stopOpacity={0.95} /><stop offset=".35" stopColor={b} stopOpacity={0.5} /><stop offset="1" stopColor={b} stopOpacity={0} /></radialGradient>;
  return (
    <defs>
      <radialGradient id="gp-shadow"><stop offset="0" stopColor="#1C0B05" /><stop offset=".55" stopColor="#1C0B05" stopOpacity={0.7} /><stop offset="1" stopColor="#1C0B05" stopOpacity={0} /></radialGradient>
      {g("gp-glow-fire", "#FFD27A", "#FF7A1F")}{g("gp-glow-blue", "#BFE6FF", "#2E8BFF")}{g("gp-glow-sun", "#FFF2C4", "#FFB347")}
      <linearGradient id="gp-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3CF" stopOpacity={0.6} /><stop offset="1" stopColor="#FFF3CF" stopOpacity={0} /></linearGradient>
      <linearGradient id="gp-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8C7A5E" stopOpacity={0.55} /><stop offset=".6" stopColor="#B29468" stopOpacity={0.85} /><stop offset="1" stopColor="#7A5B3C" stopOpacity={0.35} /></linearGradient>
      <linearGradient id="gp-wetfade" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
      <mask id="gp-wet" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#gp-wetfade)" /></mask>
    </defs>
  );
}
