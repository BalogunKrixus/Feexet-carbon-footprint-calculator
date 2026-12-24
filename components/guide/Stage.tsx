"use client";

/* eslint-disable @next/next/no-img-element */
import { type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ART, CAST, SCALE, BLINKS, FRIENDS, type Act, type Place, type Sprite } from "./cast";

const src = (n: string) => `${ART}${n}.webp`;
/** Everything is drawn against his standing height, so he never grows or shrinks between poses. */
const UNIT = 440;
const box = (n: Sprite, k = 1): CSSProperties => ({ width: `calc(var(--m) * ${((CAST[n][0] / UNIT) * (SCALE[n] ?? 1) * k).toFixed(4)})`, aspectRatio: `${CAST[n][0]} / ${CAST[n][1]}` });

export function Img({ n, k, className }: { n: Sprite; k?: number; className?: string }) {
  return <img src={src(n)} alt="" draggable={false} className={className} style={k === undefined ? undefined : box(n, k)} />;
}

/** Fetch what he will need next, so every reaction is instant. */
export const preload = (names: (Sprite | undefined)[]) => { for (const n of new Set(names)) if (n) { new Image().src = src(n); if (BLINKS.has(n)) new Image().src = src(`${n}-blink`); if (n === "walk") new Image().src = src("walk-2"); if (n === "wave") new Image().src = src("wave-arm"); } };

function Hero({ pose, still }: { pose: Sprite; still?: boolean }) {
  const img = <>{pose === "wave" && <img src={src("wave-arm")} alt="" className="st-arm" draggable={false} />}<img src={src(pose)} alt="" draggable={false} />{BLINKS.has(pose) && !still && <img src={src(`${pose}-blink`)} alt="" className="st-blink" draggable={false} />}{pose === "walk" && !still && <img src={src("walk-2")} alt="" className="st-step2" draggable={false} />}</>;
  if (still) return <div className="st-hero" style={box(pose)}>{img}</div>;
  // A new pose lands with a small squash, like a stop-motion frame.
  return (
    <motion.div key={pose} className="st-hero" style={{ ...box(pose), originY: 1 }} initial={{ scaleY: 0.8, scaleX: 1.12 }} animate={{ scaleY: 1, scaleX: 1 }} transition={{ type: "spring", stiffness: 420, damping: 13 }}>
      <div className="st-live" data-pose={pose}>{img}</div>
    </motion.div>
  );
}

const Smoke = ({ light }: { light?: boolean }) => <span className="st-smoke" data-light={light || undefined}>{[0, 1, 2, 3].map((i) => <i key={i} style={{ animationDelay: `${-i * 0.8}s` }} />)}</span>;

function Things({ act }: { act: Act }) {
  const { prop, size = 1, at = "beside", fx } = act;
  if (!prop) return null;
  const k = (at === "behind" ? 1.12 : at === "hands" ? 0.52 : 0.62) * size;
  return (
    <motion.div key={`${prop}${size}`} className={`st-prop is-${at}`}
      initial={at === "sky" ? { y: -80, opacity: 0 } : at === "hands" ? { y: -120, opacity: 0 } : { scale: 0, originY: 1 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: at === "hands" ? 14 : 15, delay: 0.06 }}>
      <Img n={prop} k={k} />
      {(fx === "smoke" || fx === "steam") && <Smoke light={fx === "steam"} />}
    </motion.div>
  );
}

const COLOURS = ["#FFD36B", "#FF7A5C", "#FFFFFF", "#BCEC30", "#4CB7F0"];
/** Paper confetti, for good moments only. */
export function Confetti({ fire }: { fire: number }) {
  if (!fire) return null;
  return <span key={fire} className="st-confetti" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ "--x": `${Math.round(Math.sin(i * 2.4) * 46)}cqw`, "--y": `${-28 - ((i * 37) % 44)}cqh`, "--r": `${(i * 97) % 540}deg`, background: COLOURS[i % 5], animationDelay: `${(i % 6) * 0.03}s` } as CSSProperties} />)}</span>;
}

export interface StageProps {
  place: Place;
  act: Act;
  /** Size of the cloud he carries, 0 to 1. */
  cloud?: number;
  /** How many people stand with him, besides him. */
  people?: number;
  confetti?: number;
  /** On the results pages the stage is a picture above the page, not the whole screen. */
  results?: boolean;
  still?: boolean;
  label: string;
  children?: ReactNode;
}

export function Stage({ place, act, cloud, people = 0, confetti = 0, still, results, label, children }: StageProps) {
  const now = act;
  const at = now.prop ? now.at ?? "beside" : cloud !== undefined ? "hands" : "none";
  const scene = (
    <div className="st-cast" data-at={at} data-fx={now.fx} data-crowd={people > 0 ? (people > 5 ? "lots" : "some") : undefined}>
      {at !== "beside" && <Things act={now} />}
      {at === "hands" && cloud !== undefined && !now.prop && (
        <motion.div className="st-prop is-hands is-cloud" initial={false} animate={{ width: `calc(var(--m) * ${(0.42 + cloud * 0.92).toFixed(3)})` }} transition={{ type: "spring", stiffness: 90, damping: 12 }}><img src={src("cloud")} alt="" draggable={false} /></motion.div>
      )}
      {people > 0 && <span className="st-friends">{Array.from({ length: Math.min(people, 6) }, (_, i) => <motion.span key={i} initial={still ? false : { scale: 0, y: 30 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 14 }} style={{ originY: 1 }}><img src={src(FRIENDS[i % FRIENDS.length])} alt="" draggable={false} style={{ animationDelay: `${-i * 0.37}s` }} /></motion.span>)}</span>}
      <span className="st-who">
        <Hero pose={now.pose} still={still} />
        {(now.fx === "drive" && ["car", "cartwo", "carfull", "taxi", "danfo", "keke", "okada", "bus"].includes(now.pose)) && <Smoke />}
        {(now.fx === "smoke" && !now.prop) && <Smoke />}
      </span>
      {at === "beside" && <Things act={now} />}
    </div>
  );
  return (
    <div className="st" data-place={place} data-fx={now.fx} data-boxed={results || still || undefined} role="img" aria-label={label}>
      <span className="st-orb" aria-hidden="true" /><span className="st-drift" aria-hidden="true"><i /><i /><i /></span>
      <span className="st-hills" aria-hidden="true"><b><i /></b></span>
      <span className="st-ground" aria-hidden="true" />
      {(now.fx === "drive" || now.fx === "stroll") && <span className="st-lane" aria-hidden="true" />}
      {children}
      {still ? <div className="st-rig">{scene}</div> : (
        /* A new place fades in where he stands. Nothing slides across the screen. */
        <AnimatePresence initial={false}>
          <motion.div key={place} className="st-rig" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.28, delay: 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.14 } }}>{scene}</motion.div>
        </AnimatePresence>
      )}
      <Confetti fire={confetti} />
    </div>
  );
}
