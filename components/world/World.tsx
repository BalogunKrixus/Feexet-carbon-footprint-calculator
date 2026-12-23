"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import nigeria from "@svg-maps/nigeria";
import type { GreenPrintState } from "@/store/state";
import { Defs } from "./pieces";
import { HomeScene, KitchenScene, MarketScene, PowerScene, ResultScene, RoadScene, WelcomeScene, plate, regionOf } from "./scenes";

export type Place = "welcome" | "map" | "home" | "kitchen" | "road" | "market" | "power" | "result";

const MAP_NAME: Record<string, string> = { "Federal Capital Territory": "FCT (Abuja)", Nassarawa: "Nasarawa" };
const STATES = nigeria.locations.map((l) => ({ name: MAP_NAME[l.name] ?? l.name, path: l.path }));

/** The painted map, with a clickable outline of every state laid exactly over it. */
function MapScene({ value, onPick, small }: { value: string; small?: boolean; onPick?: (s: string) => void }) {
  const chosen = STATES.find((s) => s.name === value);
  return (
    <g>
      <image href={plate("map", small)} width={1536} height={1024} />
      <g transform={small ? "translate(774 236) scale(.78)" : "translate(655 232) scale(1.1)"}>
        {STATES.map((s) => <path key={s.name} d={s.path} className="gp-state" onClick={onPick && (() => onPick(s.name))} fill="#fff" stroke="none"><title>{s.name}</title></path>)}
        {chosen && (
          <motion.g key={chosen.name} initial={{ y: 0, opacity: 0 }} animate={{ y: -13, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 15 }} pointerEvents="none">
            <path d={chosen.path} fill="#3A1C0A" opacity={0.45} transform="translate(5 19)" /><path d={chosen.path} fill="#A85F16" transform="translate(0 11)" /><path d={chosen.path} fill="#FFB53E" stroke="#FFF4D8" strokeWidth={2.4} />
          </motion.g>
        )}
      </g>
    </g>
  );
}

/** Where to look on a phone. */
const FOCUS: Record<Place, number> = { welcome: 1130, map: 1064, home: 950, kitchen: 810, road: 990, market: 980, power: 950, result: 930 };

const slide = { enter: (d: number) => ({ x: d * 340, opacity: 0 }), center: { x: 0, opacity: 1 }, exit: (d: number) => ({ x: d * -240, opacity: 0 }) };

export interface WorldProps {
  place: Place;
  dir?: number;
  state: Pick<GreenPrintState, "profile" | "answers">;
  /** 0 is clear air, 1 is thick with fumes. */
  haze?: number;
  promises?: string[];
  compact?: boolean;
  /** Width over height of the space the scene has on a phone. */
  aspect?: number;
  still?: boolean;
  onPickState?: (s: string) => void;
}

export function World({ place, dir = 1, state, haze = 0, promises = [], compact, aspect = 1, still, onPickState }: WorldProps) {
  const s = { ...state, small: compact };
  // Fetch the next paintings early so every arrival is instant.
  useEffect(() => {
    if (still) return;
    const next: Record<Place, string[]> = { welcome: ["map"], map: ["home"], home: ["kitchen"], kitchen: [`road-${regionOf(state.profile.state)}`], road: ["market"], market: ["dark", "lit"], power: ["home", "lush"], result: [] };
    next[place].forEach((n) => { new Image().src = plate(n, compact); });
  }, [place, compact, still, state.profile.state]);

  const scene = {
    welcome: <WelcomeScene {...s} />, map: <MapScene value={state.profile.state} onPick={onPickState} small={compact} />, home: <HomeScene {...s} />, kitchen: <KitchenScene {...s} />,
    road: <RoadScene {...s} />, market: <MarketScene {...s} />, power: <PowerScene {...s} />, result: <ResultScene {...s} promises={promises} still={still} />,
  }[place];
  // Always fit the full height of the painting, so nobody loses their head on a short screen.
  const w = Math.min(1250, 920 * aspect), cx = Math.max(w / 2, Math.min(1536 - w / 2, FOCUS[place]));
  const frame = (box: string, node: React.ReactNode) => (
    <svg viewBox={box} preserveAspectRatio={place === "kitchen" && !compact ? "xMinYMax slice" : "xMidYMax slice"} className="absolute inset-0 h-full w-full" role="img" aria-label={DESCRIBE[place]}>
      <Defs />
      <g className={still || place === "map" ? undefined : "gp-breathe"}>{node}</g>
      <motion.rect width={2200} x={-300} height={1024} fill="url(#gp-haze)" initial={false} animate={{ opacity: haze * 0.52 }} transition={{ duration: still ? 0 : 1.6 }} pointerEvents="none" />
    </svg>
  );
  const box = compact ? `${cx - w / 2} 104 ${w} 920` : place === "kitchen" ? "-200 0 1536 1024" : "0 0 1536 1024";

  if (still) return <div className="relative h-full w-full overflow-hidden">{frame(box, scene)}</div>;
  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence initial={false} custom={dir}>
        <motion.div key={place} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 1, ease: [0.4, 0, 0.15, 1] }} className="absolute inset-0" style={{ transformOrigin: "50% 60%" }}>
          {frame(box, scene)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const DESCRIBE: Record<Place, string> = {
  welcome: "Sunrise over a Nigerian town. A woman carries tomatoes to market while a danfo passes on the road",
  map: "Map of Nigeria showing all 36 states and the FCT",
  home: "Your family outside your home in the morning",
  kitchen: "A backyard kitchen that shows the fuel you cook with",
  road: "A road at midday that shows how you travel",
  market: "A market in the late afternoon that shows what you eat",
  power: "Your home at night, showing where your light comes from",
  result: "Your home the next morning, built from your answers",
};
