"use client";

/**
 * One miniature per part of the day, in a 1254 x 1254 frame.
 * Each reads the answers so far and places real objects on its ground.
 */
import { AnimatePresence, motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import type { GreenPrintState } from "@/store/state";
import { ART, At, Cut, Glow, On, Smoke } from "./pieces";
import type { Cutout } from "./sizes";

type S = Pick<GreenPrintState, "profile" | "answers"> & { small?: boolean; still?: boolean };
export const SIZE = 1254;
export const plate = (n: string, small?: boolean) => `${ART}d-${n}${small ? "-m" : ""}.webp`;

export type Region = "lagos" | "north" | "hills" | "river";
const NORTH = ["Kano", "Katsina", "Jigawa", "Kaduna", "Kebbi", "Sokoto", "Zamfara", "Borno", "Yobe", "Bauchi", "Gombe", "Adamawa"];
const RIVER = ["Rivers", "Bayelsa", "Delta", "Akwa Ibom", "Edo", "Cross River", "Anambra", "Imo", "Abia", "Ebonyi", "Enugu"];
export const regionOf = (s: string): Region => (NORTH.includes(s) ? "north" : RIVER.includes(s) ? "river" : !s || s === "Lagos" ? "lagos" : "hills");

const Plate = ({ n, small }: { n: string; small?: boolean }) => <image href={plate(n, small)} width={SIZE} height={SIZE} />;

/** Versions of the same model. The new one fades in over the old, so only what changed appears to change. */
function Swap({ n, base, small }: { n: string; base: string; small?: boolean }) {
  return (
    <>
      <Plate n={base} small={small} />
      <AnimatePresence initial={false}>{n !== base && <motion.g key={n} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}><Plate n={n} small={small} /></motion.g>}</AnimatePresence>
    </>
  );
}

/** An object set down on the ground when an answer brings it in. */
function Enter({ children, delay = 0, high }: { children: ReactNode; delay?: number; high?: boolean }) {
  return <motion.g initial={{ y: high ? -170 : -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 230, damping: 17, delay, opacity: { duration: 0.18, delay } }}>{children}</motion.g>;
}

/** Keep things nearer the viewer in front. */
interface Thing { k: string; u: number; v: number; el: ReactNode }
const Things = ({ list }: { list: Thing[] }) => <>{[...list].sort((a, b) => a.u + a.v - b.u - b.v).map((t) => <On key={t.k} u={t.u} v={t.v}>{t.el}</On>)}</>;

/* 6 am */
export function WelcomeScene({ small, still }: S) {
  return (
    <g>
      <defs><clipPath id="gp-pole"><path d="M582 445H606V1000H582ZM440 667L330 640L200 720V1100H620V880L590 720Z" /></clipPath></defs>
      <Plate n="welcome" small={small} />
      {!still && <><g className="gp-town-a"><g transform="skewY(12)"><Cut n="i-danfo" h={104} shadow={0.35} /></g></g><g className="gp-town-b"><g transform="skewY(12)"><Cut n="i-keke" h={84} shadow={0.35} /></g></g></>}
      <g clipPath="url(#gp-pole)"><Plate n="welcome" small={small} /></g>
    </g>
  );
}

/* 7 am */
const SEATS: [number, number, boolean][] = [[0.7, 0.36, false], [0.86, 0.56, true], [0.6, 0.62, false], [0.86, 0.34, true], [0.7, 0.8, true], [0.95, 0.76, true], [0.8, 0.14, false]];
export function HomeScene({ profile, small }: S) {
  const n = Math.min(profile.householdSize || 1, 7);
  return <g><Plate n="h-day" small={small} /><AnimatePresence>{SEATS.slice(0, n).map(([u, v, flip], i) => <motion.g key={i} exit={{ opacity: 0, y: -50 }} transition={{ duration: 0.2 }} style={{ zIndex: i }}><On u={u} v={v}><Enter delay={i * 0.05}><Cut n={i % 2 ? "i-chair2" : "i-chair"} h={124} flip={flip} /></Enter></On></motion.g>)}</AnimatePresence></g>;
}

/* 8 am */
type Fuel = NonNullable<GreenPrintState["answers"]["cooking"]>["mainFuel"];
/** Pictures used in the answer tiles. */
export const STOVE: Record<Fuel, Cutout> = { "gas-lpg": "gas", kerosene: "kero", charcoal: "charcoal", firewood: "firewood", electric: "electric" };
export const STOCK: Record<Fuel, Cutout> = { "gas-lpg": "cylinder", kerosene: "jerry", charcoal: "coalsack", firewood: "wood", electric: "cylinder" };
/** The same things as models on the ground. */
const KITCHEN: Record<Fuel, string> = { "gas-lpg": "k-gas", kerosene: "k-kero", charcoal: "k-charcoal", firewood: "k-firewood", electric: "k-electric" };
const SIDE: Record<Fuel, [Cutout, number]> = { "gas-lpg": ["i-gas", 122], kerosene: ["i-kero", 168], charcoal: ["i-charcoal", 138], firewood: ["i-fire", 150], electric: ["i-electric", 108] };
const FILL: Record<Fuel, [Cutout, number]> = { "gas-lpg": ["i-cylinder", 178], kerosene: ["i-keg", 158], charcoal: ["i-coalsack", 160], firewood: ["i-wood", 128], electric: ["i-cylinder", 178] };
const SMOKY: Record<Fuel, number> = { "gas-lpg": 0, electric: 0, kerosene: 0.3, charcoal: 0.45, firewood: 0.8 };
/** where the pot sits in each version of the kitchen */
const POT: Record<Fuel, [number, number]> = { "gas-lpg": [545, 640], kerosene: [513, 625], charcoal: [513, 625], firewood: [520, 640], electric: [472, 640] };
const RESTOCK = { rarely: 1, monthly: 1, fortnightly: 2, weekly: 4 };

export function KitchenScene({ answers, small }: S) {
  const c = answers.cooking, fuel = c?.mainFuel, pot = fuel && POT[fuel], others = (c?.secondaryFuels ?? []).slice(0, 3);
  const smoky = Math.max(fuel ? SMOKY[fuel] : 0, ...others.map((f) => SMOKY[f] * 0.7));
  const stock = fuel === "electric" ? c?.secondaryFuels?.[0] : fuel;
  return (
    <g>
      <Swap base="k-gas" n={fuel ? KITCHEN[fuel] : "k-gas"} small={small} />
      <Things list={[
        ...others.map((f, i) => ({ k: f, u: 0.63 + i * 0.16, v: 0.2, el: <Enter delay={i * 0.06}><Cut n={SIDE[f][0]} h={SIDE[f][1]} /></Enter> })),
        ...(c?.refillFrequency && stock ? Array.from({ length: RESTOCK[c.refillFrequency] }, (_, i) => ({ k: `${c.refillFrequency}${i}`, u: 0.74 + (i % 2) * 0.16, v: 0.62 - Math.floor(i / 2) * 0.17, el: <Enter delay={i * 0.1}><Cut n={FILL[stock][0]} h={FILL[stock][1]} /></Enter> })) : []),
      ]} />
      {fuel && pot && <g key={fuel}>
        {smoky > 0 && <At x={pot[0]} y={pot[1] + 20}><Glow r={210} o={0.35} /></At>}
        {smoky > 0 && <At x={pot[0] + 10} y={pot[1] + 50}><Smoke n={8} dark={0.45 + smoky * 0.55} s={1.1} tint="warm" /></At>}
        <At x={pot[0]} y={pot[1] + 45}><Smoke n={4} dark={0.5} s={0.6} tint="steam" /></At>
      </g>}
    </g>
  );
}

/* noon */
/** [object, height, how far below the lane's centre its wheels sit] */
const RIDE: Record<string, [Cutout, number, number]> = { "own-car": ["i-redcar", 172, 72], "ride-hail": ["i-navycar", 172, 72], "danfo-brt": ["i-danfo", 236, 76], keke: ["i-keke", 188, 66], okada: ["i-okada", 146, 48] };
const SLOPE = 0.433;
/** the roof of the bus stop, which passing traffic goes behind */
const SHELTER: Record<Region, string> = { lagos: "M44 640L130 580L345 652L345 668L300 690V850H60V700Z", hills: "M44 640L130 580L345 652L345 668L300 690V850H60V700Z", river: "M44 640L130 580L345 652L345 668L300 690V850H60V700Z", north: "M22 665L120 596L330 675L290 700V850H60V700Z" };

/** Something that keeps crossing the model, fading in and out at its edges. */
function Loop({ from, to, secs, delay = 0, children }: { from: { x: number; y: number }; to: { x: number; y: number }; secs: number; delay?: number; children: ReactNode }) {
  return <g className="gp-loop" style={{ "--x0": `${from.x}px`, "--y0": `${from.y}px`, "--x1": `${to.x}px`, "--y1": `${to.y}px`, animationDuration: `${secs}s`, animationDelay: `${delay}s` } as CSSProperties}>{children}</g>;
}

/** A vehicle that keeps to its lane, from one edge of the ground to the other. */
function Lane({ y, stopAt, delay = 0, secs = 9, children }: { y: number; stopAt?: number; delay?: number; secs?: number; children: ReactNode }) {
  const at = (x: number) => ({ x, y: y + SLOPE * (x - 600) });
  const a = at(120), b = at(stopAt ?? 1170);
  if (stopAt) return <motion.g initial={{ ...a, opacity: 0 }} animate={{ ...b, opacity: 1 }} transition={{ duration: 1.5, ease: [0.2, 0.7, 0.25, 1], opacity: { duration: 0.35 } }}>{children}</motion.g>;
  return <Loop from={a} to={b} secs={secs} delay={delay}>{children}</Loop>;
}

export function RoadScene({ answers, profile, small, still }: S) {
  const t = answers.transport, m = t?.mainMode, region = regionOf(profile.state);
  const litres = t?.carFuelPerWeek ? { light: 1, moderate: 2, heavy: 3 }[t.carFuelPerWeek] : 0;
  const planes = t?.flightsPerYear ? { none: 0, "one-two": 1, several: 3 }[t.flightsPerYear] : 0;
  const trips = t?.interstateFrequency ? { never: 0, sometimes: 1, often: 2 }[t.interstateFrequency] : 0;
  return (
    <g>
      <defs><clipPath id="gp-shelter"><path d={SHELTER[region]} /></clipPath></defs>
      <Plate n={`r-${region}`} small={small} />
      {Array.from({ length: trips }, (_, i) => <Lane key={`b${trips}${i}`} y={700} secs={9} delay={i * 4.5}><g transform="skewY(-3)"><Cut n="i-bus" h={232} /></g></Lane>)}
      {m && RIDE[m] && (
        <Lane key={m} y={771 + RIDE[m][2]} stopAt={still ? 600 : 640}>
          {m === "own-car" && litres > 0 && <At x={-150} y={-84}><Smoke n={litres + 4} dark={0.4 + litres * 0.18} s={0.3 + litres * 0.14} tint="warm" /></At>}
          <g className="gp-idle" transform="skewY(-3)"><Cut n={RIDE[m][0]} h={RIDE[m][1]} /></g>
        </Lane>
      )}
      <g clipPath="url(#gp-shelter)"><Plate n={`r-${region}`} small={small} /></g>
      {m === "walk" && <g key="walk">
        {Array.from({ length: 9 }, (_, i) => { const x = 372 + i * 42, y = 836 + i * 19; return <g key={i} transform={`translate(${x + (i % 2 ? 13 : 0)} ${y - (i % 2 ? 15 : 0)}) rotate(26)`}><ellipse className="gp-step" style={{ animationDelay: `${i * 0.28}s` }} rx={15} ry={7} fill="#5A2A12" /></g>; })}
        <At x={790} y={1052}><Enter><Cut n="sandals" h={84} /></Enter></At>
      </g>}
      {Array.from({ length: planes }, (_, i) => (
<Loop key={`${planes}${i}`} from={{ x: -120 + i * 90, y: -20 - i * 60 }} to={{ x: 1360, y: 560 - i * 150 }} secs={10} delay={i * 2.4}><Cut n="i-plane" h={140 - i * 14} shadow={0} /></Loop>
      ))}
    </g>
  );
}

/* 4 pm */
export function MarketScene({ answers, small }: S) {
  const f = answers.food, meat = f?.redMeatFrequency, plates = f?.eatingOutFrequency ? { rarely: 0, sometimes: 1, often: 3 }[f.eatingOutFrequency] : 0;
  const big = meat === "most-days";
  return (
    <g>
      <Swap base="m-local" n={f?.foodOrigin === "mostly-imported" ? "m-shop" : f?.foodOrigin === "mixed" ? "m-mixed" : "m-local"} small={small} />
      <Things list={[
        ...(meat === "rarely" ? [{ k: "veg", u: 0.45, v: 0.78, el: <Enter><Cut n="basket" h={132} /></Enter> }] : meat ? [
          { k: `g1${meat}`, u: 0.45, v: 0.8, el: <><Enter><Cut n="i-suya" h={190} /></Enter><At y={-120}><Glow r={140} o={0.4} /></At><At y={-135}><Smoke n={big ? 8 : 6} dark={big ? 0.75 : 0.55} s={big ? 0.75 : 0.58} tint="warm" /></At></> },
          ...(big ? [{ k: "g2", u: 0.68, v: 0.8, el: <><Enter delay={0.12}><Cut n="i-suya" h={190} /></Enter><At y={-135}><Smoke n={7} dark={0.7} s={0.7} tint="warm" /></At></> }] : []),
        ] : []),
        ...Array.from({ length: plates }, (_, i) => ({ k: `t${plates}${i}`, u: 0.72 + i * 0.1, v: 0.52 - i * 0.18 + (i === 1 ? 0.18 : 0), el: <Enter delay={i * 0.1}><Cut n="i-buka" h={158} /></Enter> })),
      ]} />
    </g>
  );
}

/* 8 pm */
/** [object, height, exhaust x, exhaust y] */
const GEN: Record<string, [Cutout, number, number, number]> = { "small-petrol": ["i-gen1", 130, 48, -70], "mid-petrol": ["i-gen2", 172, 66, -92], "large-diesel": ["i-gen3", 272, 88, -266] };
/** corners of the panels on the roof: left, top, right, bottom */
const Q = [[531, 420], [730, 334], [865, 436], [640, 543]];
function Panels({ pct, night }: { pct: number; night?: boolean }) {
  const t = { 0: 0, 25: 0.25, 50: 0.5, 75: 1 }[pct] ?? 0, mix = (a: number[], b: number[]) => `${a[0] + (b[0] - a[0]) * t} ${a[1] + (b[1] - a[1]) * t}`;
  if (!t) return null;
  return <Enter key={pct} high><defs><clipPath id="gp-panels"><path d={`M${Q[0].join(" ")}L${mix(Q[0], Q[1])}L${mix(Q[3], Q[2])}L${Q[3].join(" ")}Z`} /></clipPath></defs><g clipPath="url(#gp-panels)"><image href={`${ART}i-solar${night ? "-n" : ""}.webp`} width={SIZE} height={SIZE} /></g></Enter>;
}
const CANS: Record<string, [Cutout, number, number]> = { "a-few": ["i-jerry", 1, 84], "jerry-can": ["i-jerry", 2, 112], "two-cans": ["i-jerry", 4, 112], drum: ["i-drum", 1, 178] };

export function PowerScene({ answers, small }: S) {
  const p = answers.power, gen = p?.hasGenerator ? GEN[p.generatorType] : undefined, cans = gen && p?.generatorFuelPerWeek ? CANS[p.generatorFuelPerWeek] : undefined;
  const lit = (!!p?.gridHoursPerDay && p.gridHoursPerDay !== "almost-none") || !!gen || !!p?.hasSolarOrInverter;
  const force = p?.generatorFuelPerWeek ? { "a-few": 3, "jerry-can": 4, "two-cans": 6, drum: 8 }[p.generatorFuelPerWeek] : 4;
  return (
    <g>
      <Plate n="h-dark" small={small} />
      <motion.g initial={false} animate={{ opacity: lit ? [0, 0.8, 0.1, 0.9, 0.35, 1] : 0 }} transition={{ duration: lit ? 0.9 : 0.25, times: lit ? [0, 0.12, 0.24, 0.42, 0.55, 1] : undefined }}><Plate n="h-lit" small={small} /></motion.g>
      <Panels pct={p?.hasSolarOrInverter ? p.solarCoveragePercent : 0} night />
      {p && !lit && <At x={352} y={858}><Enter><At y={-40}><Glow r={210} o={0.8} /></At><Cut n="i-lantern" h={92} /></Enter></At>}
      <Things list={[
        ...(p?.hasBorehole ? [{ k: "tank", u: 0.86, v: 0.14, el: <Enter high><Cut n="i-tank" h={350} night /></Enter> }] : []),
        ...(gen ? [{ k: gen[0], u: 0.62, v: 0.7, el: <><Enter high><g className="gp-idle"><Cut n={gen[0]} h={gen[1]} night /></g></Enter><At x={gen[2]} y={gen[3]}><Smoke n={force + 4} dark={0.66 + force * 0.04} s={0.42 + force * 0.07} tint="night" /></At></> }] : []),
        ...(cans ? Array.from({ length: cans[1] }, (_, i) => ({ k: `${p!.generatorFuelPerWeek}${i}`, u: 0.84 + (i % 2) * 0.1, v: 0.56 - Math.floor(i / 2) * 0.12, el: <Enter delay={i * 0.1}><Cut n={cans[0]} h={cans[2]} night /></Enter> })) : []),
      ]} />
    </g>
  );
}

/* The next morning: the place you described, and what your promises do to it */
const PARKED: Record<string, [Cutout, number]> = { "own-car": ["i-redcar", 156], "ride-hail": ["i-navycar", 156], "danfo-brt": ["i-danfo", 206], keke: ["i-keke", 172], okada: ["i-okada", 132], walk: ["sandals", 58] };
export function ResultScene({ profile, answers, promises, small, still }: S & { promises: string[] }) {
  const p = answers.power, t = answers.transport, c = answers.cooking, has = (id: string) => promises.includes(id), id = still ? "-s" : "";
  const gen = p?.hasGenerator ? GEN[p.generatorType] : undefined;
  const cuts = promises.filter((x) => ["gen-curfew", "gen-size", "gen-service", "heavy-on-grid", "battery-night", "roof-solar", "estate-solar", "more-solar"].includes(x)).length, puffs = Math.max(0, 6 - cuts * 2);
  const fuel = has("gas-main") || has("gas-more") ? "gas-lpg" : has("induction") ? "electric" : c?.mainFuel, mode = has("transit-day") ? "danfo-brt" : t?.mainMode, green = Math.min(1, promises.length / 3) * 1500;
  const seats: [number, number, boolean][] = [[0.58, 0.32, false], [0.72, 0.24, true], [0.6, 0.12, false], [0.76, 0.42, true]];
  return (
    <g>
      <defs>
        <radialGradient id={`gp-green${id}`}><stop offset=".7" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
        <mask id={`gp-spread${id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={SIZE} height={SIZE}><motion.circle cx={600} cy={860} fill={`url(#gp-green${id})`} initial={still ? false : { r: 0 }} animate={{ r: green }} transition={{ duration: still ? 0 : 1.6, ease: [0.3, 0, 0.2, 1] }} /></mask>
      </defs>
      <Plate n="h-day" small={small} />
      <g mask={`url(#gp-spread${id})`}><Plate n="h-lush" small={small} /></g>
      <Panels pct={Math.max(p?.hasSolarOrInverter ? p.solarCoveragePercent : 0, has("roof-solar") || has("estate-solar") || has("more-solar") ? 75 : 0)} />
      <Things list={[
        ...(p?.hasBorehole ? [{ k: "tank", u: 0.93, v: 0.12, el: <Cut n="i-tank" h={330} /> }] : []),
        ...(gen ? [{ k: "gen", u: 0.55, v: 0.74, el: <><Cut n={gen[0]} h={gen[1] * 0.86} />{puffs > 0 && <At x={gen[2] * 0.86} y={gen[3] * 0.86}><Smoke n={puffs + 2} dark={0.4 + puffs * 0.06} s={0.3 + puffs * 0.07} /></At>}</> }] : []),
        ...(fuel ? [{ k: fuel, u: 0.86, v: 0.86, el: <><Enter><Cut n={SIDE[fuel][0]} h={SIDE[fuel][1] * 0.86} /></Enter>{SMOKY[fuel] > 0 && <At y={-90}><Smoke n={4} dark={SMOKY[fuel] * 0.8} s={0.55} tint="warm" /></At>}</> }] : []),
        ...seats.slice(0, Math.min(profile.householdSize || 1, 4)).map(([u, v, flip], i) => ({ k: `s${i}`, u, v, el: <Cut n={i % 2 ? "i-chair2" : "i-chair"} h={96} flip={flip} /> })),
        ...(mode ? [{ k: mode, u: 0.9, v: 0.52, el: <Enter><Cut n={PARKED[mode][0]} h={PARKED[mode][1]} /></Enter> }] : []),
        ...((has("sort-food") || has("home-greens") || has("balcony-greens")) ? [0.68, 0.76].map((u, i) => ({ k: `seed${i}`, u, v: 0.95, el: <Enter delay={i * 0.1}><Cut n="i-seedling" h={104} /></Enter> })) : []),
      ]} />
    </g>
  );
}
