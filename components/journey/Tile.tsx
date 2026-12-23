"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** An answer you pick by looking at it. */
export function Tile({ art, box = [260, 180], label, note, selected, multi, onClick }: { art: ReactNode; box?: [number, number]; label: string; note?: string; selected: boolean; multi?: boolean; onClick: () => void }) {
  const [w, h] = box;
  return (
    <motion.button type="button" role={multi ? "checkbox" : "radio"} aria-checked={selected} onClick={onClick} whileTap={{ scale: 0.95 }} className="gp-tile" data-on={selected || undefined}>
      <svg viewBox={`${-w / 2} ${-h} ${w} ${h + 10}`} className="gp-tile-art" aria-hidden="true">{art}</svg>
      <span className="gp-tile-label">{label}{note && <small>{note}</small>}</span>
      <span className="gp-tick" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg></span>
    </motion.button>
  );
}
