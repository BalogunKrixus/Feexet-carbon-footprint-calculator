"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import nigeria from "@svg-maps/nigeria";
import type { GreenPrintState } from "@/store/state";
import { ART, Defs } from "./pieces";
import { HomeScene, KitchenScene, MarketScene, PowerScene, ResultScene, RoadScene, SIZE, WelcomeScene, plate, regionOf } from "./scenes";

export type Place = "welcome" | "map" | "home" | "kitchen" | "road" | "market" | "power" | "result";

const MAP_NAME: Record<string, string> = { "Federal Capital Territory": "FCT (Abuja)", Nassarawa: "Nasarawa" };
const STATES = nigeria.locations.map((l) => ({ name: MAP_NAME[l.name] ?? l.name, path: l.path }));

/** Nigeria as a model, with a clickable outline of every state laid exactly over it. */
function MapScene({ value, onPick, small }: { value: string; small?: boolean; onPick?: (s: string) => void }) {
  const chosen = STATES.find((s) => s.name === value);
  return (
    <g>
      <image href={plate("map", small)} width={SIZE} height={SIZE} />
      <g transform="translate(32 120) scale(1.6)">
        {STATES.map((s) => <path key={s.name} d={s.path} className="gp-state" onClick={onPick && (() => onPick(s.name))} fill="#fff" stroke="none"><title>{s.name}</title></path>)}
        {chosen && (
          <motion.g key={chosen.name} initial={{ y: 0, opacity: 0 }} animate={{ y: -13, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 15 }} pointerEvents="none">
            <path d={chosen.path} fill="#2A1206" opacity={0.4} transform="translate(4 17)" /><path d={chosen.path} fill="#9A4A1C" transform="translate(0 11)" /><path d={chosen.path} fill="#FFB53E" stroke="#FFF4D8" strokeWidth={2.4} />
          </motion.g>
        )}
      </g>
    </g>
  );
}

/** Each model arrives from the side you are heading to, as if on a turning table. */
const slide = { enter: (d: number) => ({ x: `${d * 62}%`, y: "7%", scale: 0.8, opacity: 0 }), center: { x: "0%", y: "0%", scale: 1, opacity: 1 }, exit: (d: number) => ({ x: `${d * -62}%`, y: "7%", scale: 0.8, opacity: 0 }) };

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

const CLOUDS = [[4, 9, 30, 0], [62, 3, 24, 1], [84, 26, 34, 2], [34, 62, 26, 0], [90, 74, 30, 1]];

export function World({ place, dir = 1, state, haze = 0, promises = [], compact, still, onPickState }: WorldProps) {
  const s = { ...state, small: compact, still };
  // Fetch the next models early so every arrival is instant.
  useEffect(() => {
    if (still) return;
    const next: Record<Place, string[]> = { welcome: ["map", "h-day"], map: ["h-day", "k-gas"], home: ["k-gas", "k-firewood", "k-kero", "k-charcoal", "k-electric"], kitchen: [`r-${regionOf(state.profile.state)}`], road: ["m-local", "m-mixed", "m-shop"], market: ["h-dark", "h-lit"], power: ["h-day", "h-lush"], result: [] };
    next[place].forEach((n) => { new Image().src = plate(n, compact); });
  }, [place, compact, still, state.profile.state]);

  const scene = {
    welcome: <WelcomeScene {...s} />, map: <MapScene value={state.profile.state} onPick={onPickState} small={compact} />, home: <HomeScene {...s} />, kitchen: <KitchenScene {...s} />,
    road: <RoadScene {...s} />, market: <MarketScene {...s} />, power: <PowerScene {...s} />, result: <ResultScene {...s} promises={promises} />,
  }[place];
  const model = (
    <div className={still || place === "map" ? "gp-model" : "gp-model gp-float"}>
      {place !== "map" && <i className="gp-under" />}
      <svg viewBox={place === "map" ? "10 60 1234 1120" : "0 0 1254 1254"} role="img" aria-label={DESCRIBE[place]}><Defs />{scene}</svg>
    </div>
  );
  return (
    <div className="gp-sky">
      {still ? <div className={`gp-sky-is gp-sky-${place}`} /> : <AnimatePresence initial={false}><motion.div key={place} className={`gp-sky-is gp-sky-${place}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }} /></AnimatePresence>}
      <div className="gp-clouds" aria-hidden="true">
        {CLOUDS.map(([l, t, w, p], i) => <i key={i} style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, backgroundImage: `url(${ART}puff${p}.webp)`, animationDelay: `${-i * 9}s` }} />)}
      </div>
      <div className="gp-stage">
        {still ? model : (
          <AnimatePresence initial={false} custom={dir}>
            <motion.div key={place} className="gp-turn" custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 70, damping: 16, opacity: { duration: 0.45 } }}>{model}</motion.div>
          </AnimatePresence>
        )}
      </div>
      <div className="gp-smog" style={{ opacity: haze }} aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} style={{ backgroundImage: `url(${ART}puff${i % 3}.webp)`, animationDelay: `${-i * 7}s` }} />)}</div>
    </div>
  );
}

const DESCRIBE: Record<Place, string> = {
  welcome: "A model Nigerian neighbourhood at sunrise, with a danfo and a keke passing through",
  map: "Map of Nigeria showing all 36 states and the FCT",
  home: "Your home in the morning, with a chair out for everyone who lives there",
  kitchen: "A backyard kitchen that shows the fuel you cook with",
  road: "A road at midday that shows how you travel",
  market: "A market in the late afternoon that shows what you eat",
  power: "Your home at night, showing where your light comes from",
  result: "Your home the next morning, built from your answers",
};
