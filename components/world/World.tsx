"use client";

import { AnimatePresence, motion } from "framer-motion";
import nigeria from "@svg-maps/nigeria";
import type { GreenPrintState } from "@/store/state";
import { C } from "./art";
import { Horizon, regionOf } from "./horizon";
import { HomeScene, KitchenScene, MarketScene, PowerScene, ResultScene, RoadScene, WelcomeScene } from "./scenes";

export type Place = "welcome" | "map" | "home" | "kitchen" | "road" | "market" | "power" | "result";

/** Sky, distant land and the sun's position. The sun crosses the screen as the day goes on. */
export const SKY: Record<Place, { sky: [string, string, string]; far: string; near: string; sun: [number, number, string]; night?: boolean }> = {
  welcome: { sky: ["#0E8FA3", "#8BCFC0", "#FFD98A"], far: "#5FAFA5", near: "#2C8579", sun: [1130, 520, "#FFF0B8"] },
  map: { sky: ["#0A93A6", "#2FB3BE", "#8AD6D0"], far: "#0A93A6", near: "#0A93A6", sun: [700, 420, "#FFF0B8"] },
  home: { sky: ["#38B3C6", "#A4DEDB", "#FFE7B0"], far: "#86C7B6", near: "#53A27F", sun: [800, 400, "#FFF3C4"] },
  kitchen: { sky: ["#4FC0D0", "#BCE6DC", "#FFEAB8"], far: "#92CDB6", near: "#5BA97B", sun: [900, 310, "#FFF3C4"] },
  road: { sky: ["#0AA3C4", "#66CBDD", "#D5F2EE"], far: "#8CCBD0", near: "#4E9FA0", sun: [1090, 260, "#FFF8D8"] },
  market: { sky: ["#F08A3C", "#F9B65C", "#FFE2A3"], far: "#DB8A54", near: "#B8693F", sun: [1290, 400, "#FFF0B0"] },
  power: { sky: ["#031626", "#0A3049", "#1F5A73"], far: "#0F3D54", near: "#0A2C3F", sun: [1390, 300, "#F2F4E4"], night: true },
  result: { sky: ["#29A8BC", "#9BDAD3", "#FFE3A0"], far: "#79BDB0", near: "#479378", sun: [880, 420, "#FFF0B8"] },
};

const MAP_NAME: Record<string, string> = { "Federal Capital Territory": "FCT (Abuja)", Nassarawa: "Nasarawa" };
const STATES = nigeria.locations.map((l) => ({ name: MAP_NAME[l.name] ?? l.name, path: l.path }));

function MapScene({ value, onPick, compact }: { value: string; compact?: boolean; onPick?: (s: string) => void }) {
  const chosen = STATES.find((s) => s.name === value);
  return (
    <g transform={compact ? "translate(800 340) scale(.7)" : "translate(655 196) scale(1.1)"}>
      <g transform="translate(0 16)" fill={C.leafDark}>{STATES.map((s) => <path key={s.name} d={s.path} stroke={C.leafDark} strokeWidth={5} />)}</g>
      {STATES.map((s, i) => (
        <path key={s.name} d={s.path} className="gp-state" onClick={onPick && (() => onPick(s.name))} fill={[C.leafLight, "#83C566", "#5DAF50"][i % 3]} stroke="#F5F8FA" strokeWidth={1.6}><title>{s.name}</title></path>
      ))}
      {chosen && (
        <motion.g key={chosen.name} initial={{ y: 0 }} animate={{ y: -12 }} transition={{ type: "spring", stiffness: 300, damping: 14 }} pointerEvents="none">
          <path d={chosen.path} fill="#C77E15" transform="translate(0 12)" /><path d={chosen.path} fill={C.amber} stroke="#fff" strokeWidth={3} />
        </motion.g>
      )}
    </g>
  );
}

const Cloud = ({ x, y, s, slow, night }: { x: number; y: number; s: number; slow?: boolean; night?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={night ? 0.1 : 0.82}><path className={slow ? "gp-cloud gp-cloud-slow" : "gp-cloud"} d="M-110 0Q-130 -40 -84 -48Q-70 -92 -20 -78Q18 -112 56 -74Q110 -76 108 -34Q136 -12 108 0Z" fill="#fff" /></g>
);

const slide = {
  enter: (d: number) => ({ x: d * 1750 }),
  center: { x: 0 },
  exit: (d: number) => ({ x: d * -1750 }),
};

export interface WorldProps {
  place: Place;
  dir?: number;
  state: Pick<GreenPrintState, "profile" | "answers">;
  /** 0 is clear air, 1 is thick with fumes. */
  haze?: number;
  promises?: string[];
  compact?: boolean;
  still?: boolean;
  onPickState?: (s: string) => void;
}

export function World({ place, dir = 1, state, haze = 0, promises = [], compact, still, onPickState }: WorldProps) {
  const p = SKY[place], ease = { duration: still ? 0 : 1.1, ease: [0.6, 0, 0.25, 1] as const };
  const id = still ? "gp-sky-still" : "gp-sky";
  const region = regionOf(state.profile.state);
  const isMap = place === "map";
  const scene = {
    welcome: <WelcomeScene />, map: <MapScene value={state.profile.state} onPick={onPickState} compact={compact} />, home: <HomeScene {...state} />, kitchen: <KitchenScene {...state} />,
    road: <RoadScene {...state} />, market: <MarketScene {...state} />, power: <PowerScene {...state} />, result: <ResultScene {...state} promises={promises} />,
  }[place];

  return (
    <svg viewBox={compact ? "620 180 880 790" : "0 0 1600 1000"} preserveAspectRatio="xMidYMax slice" className="block h-full w-full" role="img" aria-label={DESCRIBE[place]}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {p.sky.map((c, i) => <motion.stop key={i} offset={[0, 0.45, 0.78][i]} initial={false} animate={{ stopColor: c }} transition={ease} />)}
        </linearGradient>
        <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#FFF6CF" stopOpacity={0.75} /><stop offset="1" stopColor="#FFF6CF" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-400} y={-900} width={2400} height={2100} fill={`url(#${id})`} />
      {p.night && [[700, 260], [820, 190], [960, 300], [1080, 210], [1220, 260], [1300, 180], [1480, 240], [560, 330], [420, 200], [240, 280], [900, 420], [1500, 420]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 3 : 4.5} fill="#fff" className="gp-twinkle" style={{ animationDelay: `${-i * 0.7}s` }} />)}
      {!isMap && (
        <motion.g initial={false} animate={{ x: p.sun[0], y: p.sun[1] }} transition={ease}>
          <circle r={250} fill={`url(#${id}-glow)`} opacity={p.night ? 0.3 : 1} /><circle r={p.night ? 44 : 66} fill={p.sun[2]} />
          {p.night && <><circle cx={-12} cy={-10} r={8} fill="#CDD5C8" /><circle cx={14} cy={12} r={11} fill="#CDD5C8" /></>}
        </motion.g>
      )}
      <Cloud x={720} y={350} s={0.75} night={p.night} /><Cloud x={1330} y={280} s={1} slow night={p.night} /><Cloud x={300} y={240} s={1.1} night={p.night} />
      {!isMap && <motion.g key={`${region}${p.near}`} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9 }}><Horizon region={region} far={p.far} near={p.near} lights={p.night} /></motion.g>}
      <motion.rect x={-400} y={-300} width={2400} height={1400} fill="#8B7355" initial={false} animate={{ opacity: haze * 0.5 }} transition={{ duration: 1.2 }} pointerEvents="none" />
      {still ? scene : (
        <AnimatePresence initial={false} custom={dir}>
          <motion.g key={place} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={ease}>{scene}</motion.g>
        </AnimatePresence>
      )}
    </svg>
  );
}

const DESCRIBE: Record<Place, string> = {
  welcome: "Sunrise over a Nigerian road with a danfo and a keke driving past",
  map: "Map of Nigeria showing all 36 states and the FCT",
  home: "Your family outside your home in the morning",
  kitchen: "An outdoor kitchen that shows the fuel you cook with",
  road: "A road at midday that shows how you travel",
  market: "A market in the late afternoon that shows what you eat",
  power: "Your home at night, showing where your light comes from",
  result: "Your street the next morning, built from your answers",
};
