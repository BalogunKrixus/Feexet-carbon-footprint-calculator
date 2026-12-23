"use client";

/**
 * One painted scene per part of the day, in a 1536 x 1024 frame.
 * Each reads the answers so far and places cut-outs into the painting.
 */
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import type { GreenPrintState } from "@/store/state";
import { Air, ART, At, Cut, Glow, Smoke } from "./pieces";
import type { Cutout } from "./sizes";

type S = Pick<GreenPrintState, "profile" | "answers"> & { small?: boolean };
export const plate = (n: string, small?: boolean) => `${ART}${n}${small ? "-m" : ""}.webp`;

export type Region = "lagos" | "north" | "hills" | "river";
const NORTH = ["Kano", "Katsina", "Jigawa", "Kaduna", "Kebbi", "Sokoto", "Zamfara", "Borno", "Yobe", "Bauchi", "Gombe", "Adamawa"];
const RIVER = ["Rivers", "Bayelsa", "Delta", "Akwa Ibom", "Edo", "Cross River", "Anambra", "Imo", "Abia", "Ebonyi", "Enugu"];
export const regionOf = (s: string): Region => (NORTH.includes(s) ? "north" : RIVER.includes(s) ? "river" : !s || s === "Lagos" ? "lagos" : "hills");

export function Plate({ n, small, x = 0, w = 1536 }: { n: string; small?: boolean; x?: number; w?: number }) {
  return <image href={plate(n, small)} x={x} y={0} width={w} height={1024} preserveAspectRatio="none" />;
}

/** An object that arrives when an answer brings it in. */
export function Enter({ children, from = "pop", delay = 0 }: { children: ReactNode; from?: "pop" | "drive" | "settle"; delay?: number }) {
  const start = { pop: { scale: 0.7, opacity: 0, y: 14 }, drive: { x: -1500, opacity: 1 }, settle: { y: -70, opacity: 0 } }[from];
  const t = from === "drive" ? { duration: 1.5, ease: [0.12, 0.7, 0.2, 1] as const, delay } : { type: "spring" as const, stiffness: 210, damping: 19, delay };
  return <motion.g initial={start} animate={{ x: 0, y: 0, scale: 1, opacity: 1 }} transition={t} style={{ originX: 0.5, originY: 1 }}>{children}</motion.g>;
}

/* 6 am */
export function WelcomeScene({ small }: S) {
  return (
    <g>
      <Plate n="sunrise" small={small} />
      <At x={945} y={352}><Glow r={330} c="sun" flicker={false} o={0.55} /></At>
      <g className="gp-birds" fill="none" stroke="#3B2A2A" strokeOpacity={0.6} strokeLinecap="round">{[[0, 0, 1], [46, -20, 0.8], [84, 12, 0.75], [128, -34, 0.6], [150, 4, 0.55]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path className="gp-flap" d="M-17 -7Q-8 -12 0 0Q8 -12 17 -7" strokeWidth={3.4} /></g>)}</g>
      <g className="gp-pass-a"><Cut n="danfo" h={250} /></g>
      <g className="gp-pass-b"><Cut n="keke" h={200} /></g>
      <image href={`${ART}walkers.webp`} width={1536} height={1024} />
      <Air seed={3} />
    </g>
  );
}

/* 7 am */
const FAMILY: [Cutout, number][] = [["mum", 360], ["dad", 376], ["girl", 280], ["boy", 316], ["grandma", 344], ["kid", 252], ["sister", 344]];
const ORDER: Record<number, number[]> = { 1: [0], 2: [0, 1], 3: [0, 2, 1], 4: [0, 2, 3, 1], 5: [4, 0, 2, 3, 1], 6: [4, 0, 5, 2, 3, 1], 7: [4, 0, 5, 2, 3, 1, 6] };
export function HomeScene({ profile, small }: S) {
  const n = Math.min(profile.householdSize || 1, 7), order = ORDER[n], gap = Math.min(150, 760 / n);
  return (
    <g>
      <Plate n="home" small={small} />
      {order.map((p, i) => <At key={p} x={950 + (i - (n - 1) / 2) * gap} y={910 + (i % 2 ? 20 : 0)}><Enter><Cut n={FAMILY[p][0]} h={FAMILY[p][1]} /></Enter></At>)}
      <Air seed={5} />
    </g>
  );
}

/* 8 am */
type Fuel = NonNullable<GreenPrintState["answers"]["cooking"]>["mainFuel"];
export const STOVE: Record<Fuel, Cutout> = { "gas-lpg": "gas", kerosene: "kero", charcoal: "charcoal", firewood: "firewood", electric: "electric" };
export const STOCK: Record<Fuel, Cutout> = { "gas-lpg": "cylinder", kerosene: "jerry", charcoal: "coalsack", firewood: "wood", electric: "cylinder" };
const SMOKY: Record<Fuel, number> = { "gas-lpg": 0, electric: 0, kerosene: 0.3, charcoal: 0.45, firewood: 0.8 };
/** height of the stove, and where the pot sits on it */
const SEAT: Record<Fuel, { h: number; x: number; y: number }> = { "gas-lpg": { h: 250, x: 76, y: -112 }, kerosene: { h: 190, x: 0, y: -166 }, charcoal: { h: 200, x: 0, y: -160 }, firewood: { h: 210, x: 0, y: -118 }, electric: { h: 125, x: -4, y: -100 } };
const RESTOCK = { rarely: 1, monthly: 1, fortnightly: 2, weekly: 4 };

export function KitchenScene({ answers, small }: S) {
  const c = answers.cooking, fuel = c?.mainFuel, seat = fuel && SEAT[fuel];
  const smoky = Math.max(fuel ? SMOKY[fuel] : 0, ...(c?.secondaryFuels ?? []).map((f) => SMOKY[f] * 0.7));
  return (
    <g>
      <Plate n="kitchen" small={small} x={-260} w={1796} />
      {(c?.secondaryFuels ?? []).slice(0, 3).map((f, i) => <At key={f} x={1150 + i * 92} y={806 + i * 14}><Enter delay={i * 0.06}><Cut n={STOVE[f]} h={SEAT[f].h * 0.5} /></Enter></At>)}
      {fuel && seat && (
        <g key={fuel}><At x={935} y={930}>
          {fuel !== "electric" && <At x={seat.x} y={-90}><Glow r={fuel === "firewood" || fuel === "charcoal" ? 330 : 170} c={fuel === "gas-lpg" ? "blue" : "fire"} o={fuel === "gas-lpg" ? 0.3 : 0.55} /></At>}
          <Enter from="settle"><Cut n={STOVE[fuel]} h={seat.h} /><At x={seat.x} y={seat.y}><Cut n="pot" h={172} shadow={0} /></At></Enter>
          {smoky > 0 && <At x={seat.x + 20} y={seat.y - 90}><Smoke n={8} dark={0.25 + smoky * 0.7} s={1.35} tint="warm" /></At>}
          <At x={seat.x} y={seat.y - 155}><Smoke n={4} dark={0.5} s={0.85} tint="steam" /></At>
        </At></g>
      )}
      {c?.refillFrequency && fuel && (fuel !== "electric" || !!c.secondaryFuels?.length) && Array.from({ length: RESTOCK[c.refillFrequency] }, (_, i) => (
        <At key={`${c.refillFrequency}${i}`} x={1150 + (i % 2) * 112} y={940 + Math.floor(i / 2) * 44}><Enter delay={i * 0.1}><Cut n={STOCK[fuel === "electric" ? c.secondaryFuels[0] : fuel]} h={fuel === "firewood" ? 96 : 128} /></Enter></At>
      ))}
      <Air seed={8} />
    </g>
  );
}

/* noon */
const RIDE: Record<string, [Cutout, number]> = { "own-car": ["redcar", 258], "ride-hail": ["navycar", 250], "danfo-brt": ["danfo", 446], keke: ["keke", 380], okada: ["okada", 360], walk: ["walker", 410] };
export function RoadScene({ answers, profile, small }: S) {
  const t = answers.transport, m = t?.mainMode, region = regionOf(profile.state), wet = region === "lagos" || region === "river";
  const litres = t?.carFuelPerWeek ? { light: 1, moderate: 2, heavy: 3 }[t.carFuelPerWeek] : 0;
  const planes = t?.flightsPerYear ? { none: 0, "one-two": 1, several: 3 }[t.flightsPerYear] : 0;
  const trips = t?.interstateFrequency ? { never: 0, sometimes: 1, often: 2 }[t.interstateFrequency] : 0;
  return (
    <g>
      <Plate n={`road-${region}`} small={small} />
      {Array.from({ length: planes }, (_, i) => <At key={`${planes}${i}`} x={700 + i * 210} y={210 + ((i * 97) % 150)}><Enter from="drive" delay={i * 0.25}><g className="gp-bob"><Cut n="plane" h={62 - i * 11} shadow={0} /></g></Enter></At>)}
      {Array.from({ length: trips }, (_, i) => <At key={`b${i}`} x={620 + i * 560} y={wet && region === "lagos" ? 806 : 812}><Enter from="drive" delay={i * 0.35}><Cut n="bus" h={170} /></Enter></At>)}
      {m && RIDE[m] && (
        <g key={m}><At x={990} y={950}>
          <Enter from="drive">
            {m === "own-car" && litres > 0 && <At x={-330} y={-52}><Smoke n={litres + 3} dark={0.25 + litres * 0.17} s={0.6 + litres * 0.25} /></At>}
            <g className={m === "walk" ? "gp-stroll" : "gp-idle"}><Cut n={RIDE[m][0]} h={RIDE[m][1]} wet={wet} /></g>
          </Enter>
        </At></g>
      )}
      <Air seed={11} />
    </g>
  );
}

/* 4 pm */
export function MarketScene({ answers, small }: S) {
  const f = answers.food, meat = f?.redMeatFrequency, plates = f?.eatingOutFrequency ? { rarely: 0, sometimes: 2, often: 4 }[f.eatingOutFrequency] : 0;
  return (
    <g>
      <Plate n="market" small={small} />
      {meat && <At key={meat} x={820} y={930}><Enter from="settle">
        {meat === "rarely" ? <Cut n="beanplate" h={120} /> : <><At y={-110}><Glow r={190} o={0.5} /></At><Cut n="suya" h={meat === "most-days" ? 250 : 190} /></>}
      </Enter>{meat !== "rarely" && <At x={10} y={meat === "most-days" ? -210 : -160}><Smoke n={meat === "most-days" ? 7 : 4} dark={meat === "most-days" ? 0.6 : 0.35} s={1.5} tint="warm" /></At>}</At>}
      {f?.foodOrigin && <g key={f.foodOrigin}>
        {f.foodOrigin !== "mostly-imported" && <At x={1100} y={940}><Enter><Cut n="basket" h={170} /></Enter></At>}
        {f.foodOrigin !== "mostly-local" && <At x={f.foodOrigin === "mixed" ? 1280 : 1110} y={934}><Enter delay={0.12}><Cut n="shopbag" h={186} /></Enter></At>}
      </g>}
      {Array.from({ length: plates }, (_, i) => <At key={`${plates}${i}`} x={650 + i * 205} y={996}><Enter delay={i * 0.08}><Cut n="takeaway" h={92} /></Enter></At>)}
      <Air seed={14} />
    </g>
  );
}

/* 8 pm */
export const GEN: Record<string, { n: Cutout; h: number; x: number; y: number }> = { "small-petrol": { n: "gen1", h: 158, x: 74, y: -60 }, "mid-petrol": { n: "gen2", h: 218, x: 112, y: -84 }, "large-diesel": { n: "gen3", h: 292, x: 165, y: -290 } };
const SOLAR: Record<number, [Cutout, number, number][]> = { 0: [], 25: [["panel1", 800, 404]], 50: [["panels", 760, 402]], 75: [["panels", 720, 408], ["panels", 985, 408], ["panels", 855, 330]] };
export function Roof({ pct }: { pct: number }) {
  return <g key={pct}>{(SOLAR[pct] ?? []).map(([n, x, y], i) => <At key={`${x}${y}`} x={x} y={y}><Enter from="settle" delay={i * 0.12}><Cut n={n} h={y < 350 ? 62 : 78} shadow={0} /></Enter></At>)}</g>;
}
function FuelCans({ band }: { band: string }) {
  if (band === "a-few") return <Enter><Cut n="bottle" h={92} night /></Enter>;
  if (band === "drum") return <Enter><Cut n="drum" h={196} night /></Enter>;
  return <>{Array.from({ length: band === "two-cans" ? 4 : 2 }, (_, i) => <At key={`${band}${i}`} x={i * 80 - 30} y={(i % 2) * 22}><Enter delay={i * 0.1}><Cut n="jerry" h={112} night /></Enter></At>)}</>;
}

export function PowerScene({ answers, small }: S) {
  const p = answers.power, gen = p?.hasGenerator ? GEN[p.generatorType] : undefined;
  const lit = (!!p?.gridHoursPerDay && p.gridHoursPerDay !== "almost-none") || !!gen || !!p?.hasSolarOrInverter;
  const force = p?.generatorFuelPerWeek ? { "a-few": 3, "jerry-can": 4, "two-cans": 6, drum: 8 }[p.generatorFuelPerWeek] : 4;
  return (
    <g>
      <Plate n="dark" small={small} />
      <motion.g initial={false} animate={{ opacity: lit ? [0, 0.8, 0.1, 0.9, 0.35, 1] : 0 }} transition={{ duration: lit ? 0.9 : 0.25, times: lit ? [0, 0.12, 0.24, 0.42, 0.55, 1] : undefined }}><Plate n="lit" small={small} /></motion.g>
      <g style={{ filter: "brightness(.62) saturate(.8)" }}><Roof pct={p?.hasSolarOrInverter ? p.solarCoveragePercent : 0} /></g>
      {p?.hasBorehole && <At x={650} y={800}><Enter from="settle"><Cut n="tank" h={330} night /></Enter></At>}
      {p && !gen && <At x={885} y={930}><Enter><At y={-52}><Glow r={210} o={0.7} /></At><Cut n="lantern" h={122} /></Enter></At>}
      {gen && <g key={gen.n}><At x={760} y={935}><Enter from="settle"><g className="gp-idle"><Cut n={gen.n} h={gen.h} night /></g></Enter><At x={gen.x} y={gen.y}><Smoke n={force} dark={0.5 + force * 0.05} s={0.6 + force * 0.13} tint="night" /></At></At></g>}
      <g opacity={lit ? 1 : 0.8}><At x={1010} y={902}><Cut n="mum" h={330} night /></At><At x={1120} y={914}><Cut n="girl" h={256} night /></At></g>
      {gen && p?.generatorFuelPerWeek && <At x={1225} y={934}><FuelCans band={p.generatorFuelPerWeek} /></At>}
    </g>
  );
}

/* The next morning: the street you described, and what your promises do to it */
export function ResultScene({ profile, answers, promises, small, still }: S & { promises: string[]; still?: boolean }) {
  const p = answers.power, t = answers.transport, c = answers.cooking, has = (id: string) => promises.includes(id);
  const gen = p?.hasGenerator ? GEN[p.generatorType] : undefined;
  const cuts = ["gen-hours-reduce", "gen-service", "shift-grid-hours", "small-inverter", "led-bulbs"].filter(has).length, puffs = Math.max(0, 6 - cuts * 2);
  const n = Math.min(profile.householdSize || 1, 4), fuel = has("switch-to-gas") ? "gas-lpg" : c?.mainFuel, mode = has("danfo-more") ? "danfo-brt" : t?.mainMode;
  const green = Math.min(1, promises.length / 4) * 1250;
  return (
    <g>
      <defs>
        <radialGradient id={still ? "gp-green-s" : "gp-green"}><stop offset=".72" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
        <mask id={still ? "gp-spread-s" : "gp-spread"} maskUnits="userSpaceOnUse" x={0} y={0} width={1536} height={1024}><motion.circle cx={860} cy={720} fill={`url(#${still ? "gp-green-s" : "gp-green"})`} initial={still ? false : { r: 0 }} animate={{ r: green }} transition={{ duration: still ? 0 : 1.6, ease: [0.3, 0, 0.2, 1] }} /></mask>
      </defs>
      <Plate n="home" small={small} />
      <g mask={`url(#${still ? "gp-spread-s" : "gp-spread"})`}><Plate n="lush" small={small} /></g>
      <Roof pct={Math.max(p?.hasSolarOrInverter ? p.solarCoveragePercent : 0, has("small-inverter") ? 50 : 0)} />
      {p?.hasBorehole && <At x={645} y={798}><Cut n="tank" h={310} /></At>}
      {gen && <At x={675} y={884}><Cut n={gen.n} h={gen.h * 0.72} />{puffs > 0 && <At x={gen.x * 0.72} y={gen.y * 0.72}><Smoke n={puffs} dark={0.3 + puffs * 0.08} s={0.6 + puffs * 0.14} /></At>}</At>}
      {fuel && <g key={fuel}><At x={1290} y={860}><Enter><Cut n={STOVE[fuel]} h={SEAT[fuel].h * 0.58} /></Enter>{SMOKY[fuel] > 0 && <At y={-110}><Smoke n={4} dark={SMOKY[fuel] * 0.8} s={0.9} tint="warm" /></At>}</At></g>}
      {ORDER[n].map((f, i) => <At key={f} x={905 + (i - (n - 1) / 2) * 92} y={856 + (i % 2) * 8}><Cut n={FAMILY[f][0]} h={FAMILY[f][1] * 0.62} /></At>)}
      {mode && RIDE[mode] && <g key={mode}><At x={mode === "walk" ? 1150 : 1150} y={990}><Enter from="drive"><Cut n={RIDE[mode][0]} h={RIDE[mode][1] * (mode === "walk" ? 0.7 : 0.58)} /></Enter></At></g>}
      {has("compost-organic") && [560, 660].map((x) => <At key={x} x={x} y={955}><Enter><Cut n="seedling" h={120} /></Enter></At>)}
      {!still && <Air seed={20} />}
    </g>
  );
}
