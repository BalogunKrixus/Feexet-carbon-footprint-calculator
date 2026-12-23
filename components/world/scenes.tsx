"use client";

/** One scene per part of the day. Each reads the answers so far and redraws itself. */
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import type { GreenPrintState } from "@/store/state";
import {
  At, Bottle, Bus, C, Candle, Car, CharcoalStove, CoalSack, Danfo, Drum, ElectricCooker, FAMILY, Firewood, GasBurner, GasCylinder,
  GenLarge, GenMid, GenSmall, Hen, House, JerryCan, Keke, KeroStove, Mango, Okada, Palm, Person, Pile, Plane, Pole, Pot, RoadSign, Smoke,
  Supermarket, Suya, Table, Takeaway, Umbrella, WaterTank, WoodBundle, Yams, Basket,
} from "./art";

type S = Pick<GreenPrintState, "profile" | "answers">;

/** An object that arrives when an answer brings it in. */
export function Enter({ children, from = "pop", delay = 0 }: { children: ReactNode; from?: "pop" | "left" | "right" | "drop"; delay?: number }) {
  const start = { pop: { scale: 0, opacity: 0 }, left: { x: -900 }, right: { x: 900 }, drop: { y: -260, opacity: 0 } }[from];
  return (
    <motion.g initial={start} animate={{ x: 0, y: 0, scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: from === "pop" ? 260 : 60, damping: from === "pop" ? 18 : 15, delay }} style={{ originX: 0.5, originY: 1 }}>
      {children}
    </motion.g>
  );
}
const Ground = ({ fill, edge, y = 772 }: { fill: string; edge?: string; y?: number }) => (
  <><path d={`M-80 ${y}Q400 ${y - 16} 820 ${y}T1680 ${y - 4}V1100H-80Z`} fill={fill} />{edge && <path d={`M-80 ${y}Q400 ${y - 16} 820 ${y}T1680 ${y - 4}v14Q1240 ${y + 14} 820 ${y + 16}T-80 ${y + 14}Z`} fill={edge} />}</>
);
const Tufts = ({ fill, list }: { fill: string; list: [number, number][] }) => <>{list.map(([x, y]) => <path key={x} transform={`translate(${x} ${y})`} d="M-16 0Q-14 -16 -20 -24Q-6 -18 -4 0Q-2 -22 4 -32Q8 -16 6 0Q12 -14 20 -20Q14 -8 16 0Z" fill={fill} />)}</>;

/* ───── 6 am: the road into town ───── */
export function WelcomeScene() {
  return (
    <g>
      <Ground fill="#1C6B47" edge="#2F8F55" y={752} />
      <At x={730} y={790} s={1.05}><Palm h={330} /></At><At x={1370} y={786} s={1.1}><Mango /></At>
      <path d="M-80 790H1680V884H-80Z" fill="#2E3E4B" /><path d="M-80 790H1680v8H-80Z" fill="#E7D3AC" />
      <path d="M-80 838H1680" stroke="#F5F8FA" strokeOpacity={0.75} strokeWidth={7} strokeDasharray="70 50" />
      <path d="M-80 884H1680V1100H-80Z" fill={C.clay} />
      <g className="gp-drive-b"><At y={828} s={0.72} flip><Keke spin /></At></g>
      <g className="gp-drive-a"><At y={872} s={0.95}><Danfo spin /></At></g>
      <At x={900} y={918} s={0.95}><Person look={FAMILY[0].look} load walking /></At>
      <At x={1220} y={922} s={0.92}><Person look={FAMILY[1].look} wave /></At><At x={1290} y={922} s={0.6}><Person look={FAMILY[2].look} wave /></At>
      <Tufts fill="#8E3F22" list={[[790, 918], [1080, 912], [1450, 926], [380, 920]]} />
    </g>
  );
}

/* ───── 7 am: your compound ───── */
export function HomeScene({ profile }: S) {
  const n = Math.min(profile.householdSize || 1, 7);
  const spread = Math.min(84, 520 / n);
  return (
    <g>
      <Ground fill="#C9713F" edge="#DB8A55" />
      <At x={1440} y={800}><Mango /></At><At x={650} y={796}><Palm h={300} /></At>
      <At x={1060} y={806} s={1.06}><House /></At>
      <path d="M560 838Q1060 812 1560 838L1700 1100H420Z" fill="#B7612F" opacity={0.45} />
      {FAMILY.slice(0, n).map((p, i) => (
        <At key={i} x={1060 + (i - (n - 1) / 2) * spread} y={886 + (i % 2) * 16} s={p.s * 0.92}><Enter><Person look={p.look} wave={i === n - 1} /></Enter></At>
      ))}
      <At x={760} y={910}><Hen /></At><At x={822} y={930} s={0.7} flip><Hen /></At>
    </g>
  );
}

/* ───── 8 am: the outdoor kitchen ───── */
const STOVE = { "gas-lpg": GasBurner, kerosene: KeroStove, charcoal: CharcoalStove, firewood: Firewood, electric: ElectricCooker };
const STOVE_TOP = { "gas-lpg": 46, kerosene: 80, charcoal: 92, firewood: 44, electric: 50 };
const SMOKY = { "gas-lpg": 0, electric: 0, kerosene: 0.35, charcoal: 0.45, firewood: 0.75 };
const RESTOCK = { rarely: 1, monthly: 1, fortnightly: 2, weekly: 4 };

export function FuelStock({ fuel }: { fuel?: string }) {
  if (fuel === "kerosene") return <JerryCan color="#5AA7D6" />;
  if (fuel === "charcoal") return <CoalSack />;
  if (fuel === "firewood") return <WoodBundle />;
  return <GasCylinder color={C.coral} />;
}

export function KitchenScene({ answers }: S) {
  const c = answers.cooking, fuel = c?.mainFuel;
  const Main = fuel && STOVE[fuel];
  const smoky = Math.max(fuel ? SMOKY[fuel] : 0, ...(c?.secondaryFuels ?? []).map((f) => SMOKY[f] * 0.7));
  const low = fuel === "firewood";
  return (
    <g>
      <Ground fill="#A9542F" edge="#C06A3E" />
      <At x={610} y={800}><Mango fruit={false} /></At><At x={1540} y={800}><Palm h={320} /></At>
      {/* lean-to with a zinc roof */}
      <path d="M770 800V470M1440 800V510" stroke={C.woodDark} strokeWidth={16} />
      <path d="M786 800V500H1430V800Z" fill="#E9C48E" opacity={0.85} />
      {[830, 930, 1330].map((x, i) => <g key={x}><path d={`M${x} 548v26`} stroke={C.ink} strokeWidth={4} /><path d={`M${x - 26} 574h52l-8 34h-36z`} fill={[C.coral, C.steelDark, C.teal][i]} /></g>)}
      <path d="M810 548H1410" stroke={C.woodDark} strokeWidth={6} />
      <path d="M730 474L1480 520 1490 496 740 440Z" fill={C.steelDark} /><path d="M740 440L1490 496 1470 462 760 412Z" fill={C.steel} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${778 + i * 60} ${415 + i * 4.3}l-10 ${30 + i}`} stroke={C.steelDark} strokeWidth={5} />)}
      {!low && <At x={1100} y={868}><Table w={330} h={110} /></At>}
      <g transform={`translate(1100 ${low ? 880 : 758})`}>
        {Main && fuel && <g key={fuel}><Enter from="drop"><Main />
          <At x={fuel === "gas-lpg" ? 40 : 0} y={-STOVE_TOP[fuel] - (low ? 12 : 0)} s={low ? 1.25 : 1}>
            <Pot />{[-24, 0, 24].map((x, i) => <path key={x} className="gp-steam" style={{ animationDelay: `${-i * 0.9}s` }} d={`M${x} -78q-10-14 0-28t0-28`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />)}
          </At></Enter></g>}
        {smoky > 0 && <At x={20} y={-200}><Smoke n={4} dark={smoky} s={1.5} /></At>}
      </g>
      <At x={900} y={888} s={1.08}><Person look={FAMILY[0].look} wave={!!fuel} /></At>
      {(c?.secondaryFuels ?? []).slice(0, 3).map((f, i) => { const A = STOVE[f]; return <At key={f} x={1330 + i * 100} y={900 + (i % 2) * 24} s={0.72}><Enter><A /></Enter></At>; })}
      {c?.refillFrequency && fuel !== "electric" && Array.from({ length: RESTOCK[c.refillFrequency] }, (_, i) => (
        <At key={`${c.refillFrequency}${i}`} x={1015 + i * 72} y={918} s={0.62}><Enter delay={i * 0.12}><FuelStock fuel={fuel} /></Enter></At>
      ))}
    </g>
  );
}

/* ───── noon: on the road ───── */
export function RoadScene({ answers }: S) {
  const t = answers.transport, m = t?.mainMode;
  const moving = !!m;
  const litres = t?.carFuelPerWeek ? { light: 1, moderate: 2, heavy: 3 }[t.carFuelPerWeek] : 0;
  const planes = t?.flightsPerYear ? { none: 0, "one-two": 1, several: 3 }[t.flightsPerYear] : 0;
  const trips = t?.interstateFrequency ? { never: 0, sometimes: 1, often: 2 }[t.interstateFrequency] : 0;
  return (
    <g>
      {Array.from({ length: planes }, (_, i) => <At key={`p${planes}${i}`} x={870 + i * 220} y={330 + (i % 2) * 90} s={0.85 - i * 0.12}><Enter from="left" delay={i * 0.15}><g className="gp-bob"><path d="M-330 -28H-130" stroke="#fff" strokeOpacity={0.65} strokeWidth={9} strokeLinecap="round" /><Plane /></g></Enter></At>)}
      <Ground fill="#4C9E5C" edge="#6DB955" y={752} />
      <g className={moving ? "gp-scroll" : undefined}>
        {[0, 1600].map((o) => <g key={o} transform={`translate(${o} 0)`}>
          <At x={120} y={792}><Palm h={300} /></At><At x={470} y={786} s={0.9}><Mango /></At><At x={800} y={790}><Pole /></At><At x={1130} y={788} s={0.95}><Palm h={260} /></At><At x={1440} y={788}><Mango /></At>
        </g>)}
      </g>
      <path d="M-80 800H1680V930H-80Z" fill="#3A4955" /><path d="M-80 800H1680v9H-80Z" fill="#E7D3AC" />
      <path className={moving ? "gp-dash" : undefined} d="M-300 858H1900" stroke="#F5F8FA" strokeOpacity={0.8} strokeWidth={8} strokeDasharray="80 60" />
      <path d="M-80 930H1680V1100H-80Z" fill={C.clay} /><path d="M-80 930H1680v10H-80Z" fill="#D88A57" />
      {trips > 0 && <><At x={1300} y={802} s={0.8}><Enter><RoadSign /></Enter></At>{Array.from({ length: trips }, (_, i) => <At key={i} x={760 + i * 260} y={832} s={0.55}><Enter from="left" delay={0.1 + i * 0.2}><Bus /></Enter></At>)}</>}
      {m && <g key={m}><At x={1080} y={914} s={m === "walk" ? 1.35 : 1.18}><Enter from="left">
        {m === "own-car" && <Car spin />}{m === "ride-hail" && <Car spin body={C.navy} pin />}{m === "danfo-brt" && <Danfo spin />}{m === "keke" && <Keke spin />}{m === "okada" && <Okada spin />}{m === "walk" && <Person look={FAMILY[1].look} walking />}
        {m === "own-car" && litres > 0 && <At x={-176} y={-34}><Smoke n={litres + 1} dark={0.25 + litres * 0.12} s={0.5 + litres * 0.12} /></At>}
      </Enter></At></g>}
    </g>
  );
}

/* ───── 4 pm: the market ───── */
export function MarketScene({ answers }: S) {
  const f = answers.food;
  const meat = f?.redMeatFrequency, local = f?.foodOrigin !== "mostly-imported", shop = f?.foodOrigin === "mostly-imported" || f?.foodOrigin === "mixed";
  const plates = f?.eatingOutFrequency ? { rarely: 1, sometimes: 2, often: 5 }[f.eatingOutFrequency] : 0;
  return (
    <g>
      <Ground fill="#B4602F" edge="#CE7B45" />
      {shop && <At x={1290} y={800} s={1.05}><Enter><Supermarket /></Enter></At>}
      {!shop && [[1240, C.teal, C.paper], [1470, C.amber, C.coral]].map(([x, a, b]) => <At key={x} x={x as number} y={800} s={0.82}><Umbrella a={a as string} b={b as string} /><Table w={210} h={70} /></At>)}
      {local && <g>
        <At x={880} y={846} s={1.2}><Umbrella a={C.coral} b="#FBE3B5" /></At>
        <At x={880} y={866}><Person look={FAMILY[4].look} /></At>
        <At x={880} y={884}><Table w={360} h={92} /></At>
        <At x={758} y={792}><Pile color={C.coral} n={4} r={12} /></At><At x={850} y={792}><Pile color={C.amber} n={3} r={13} /></At><At x={926} y={792}><Pile color={C.leaf} n={3} r={12} /></At><At x={1008} y={792} s={0.75}><Yams /></At>
        <At x={770} y={918} s={0.8}><Basket /></At>
      </g>}
      {!local && <At x={860} y={880}><Enter><Person look={FAMILY[4].look} /></Enter></At>}
      {(meat === "few-week" || meat === "most-days") && <g key={meat}><At x={1190} y={920} s={meat === "most-days" ? 1.1 : 0.85}><Enter><Suya /></Enter><At x={0} y={-150}><Smoke n={meat === "most-days" ? 5 : 3} dark={meat === "most-days" ? 0.55 : 0.3} s={1} /></At></At></g>}
      {meat === "rarely" && <At x={1180} y={930} s={1.05}><Enter><Basket /></Enter></At>}
      <At x={1390} y={930} s={0.98}><Person look={FAMILY[1].look} wave={!!f} /></At><At x={1470} y={940} s={0.68}><Person look={FAMILY[2].look} /></At>
      {Array.from({ length: plates }, (_, i) => <At key={`${plates}${i}`} x={930 + (i % 3) * 78} y={930 - Math.floor(i / 3) * 46} s={0.62}><Enter delay={i * 0.08}><Takeaway /></Enter></At>)}
    </g>
  );
}

/* ───── 8 pm: light has gone ───── */
const GEN = { "small-petrol": GenSmall, "mid-petrol": GenMid, "large-diesel": GenLarge };
const EXHAUST = { "small-petrol": [62, -50], "mid-petrol": [92, -64], "large-diesel": [106, -178] } as const;
function FuelCans({ band }: { band: string }) {
  if (band === "a-few") return <Enter><Bottle /></Enter>;
  if (band === "drum") return <Enter><Drum /></Enter>;
  return <>{Array.from({ length: band === "two-cans" ? 4 : 2 }, (_, i) => <At key={`${band}${i}`} x={i * 58} y={(i % 2) * 14} s={0.8}><Enter delay={i * 0.1}><JerryCan /></Enter></At>)}</>;
}

export function PowerScene({ answers }: S) {
  const p = answers.power, gen = p?.hasGenerator && p.generatorType !== "none" ? p.generatorType : null;
  const Gen = gen ? GEN[gen as keyof typeof GEN] : null;
  const ex = gen ? EXHAUST[gen as keyof typeof EXHAUST] : null;
  const lit = (p?.gridHoursPerDay && p.gridHoursPerDay !== "almost-none") || !!gen || !!p?.hasSolarOrInverter;
  const force = p?.generatorFuelPerWeek ? { "a-few": 2, "jerry-can": 3, "two-cans": 5, drum: 7 }[p.generatorFuelPerWeek] : 3;
  return (
    <g>
      <Ground fill="#0C2E40" edge="#164357" />
      <At x={690} y={804}><Pole /></At><path d="M640 432Q980 540 1260 596M640 464Q980 572 1260 604M-80 380Q300 470 640 432" fill="none" stroke="#04141F" strokeWidth={4} />
      {p?.gridHoursPerDay && p.gridHoursPerDay !== "almost-none" && <circle className="gp-spark" cx={730} cy={490} r={9} fill={C.lime} />}
      {p?.hasBorehole && <At x={1500} y={806}><Enter from="drop"><WaterTank /></Enter></At>}
      <At x={1130} y={812} s={1.04}><House night lit={lit} solar={p?.hasSolarOrInverter ? { 0: 0, 25: 1, 50: 2, 75: 4 }[p.solarCoveragePercent ?? 25] : 0} /></At>
      {p && !lit && <At x={1130} y={880}><Enter><Candle /></Enter></At>}
      <At x={1075} y={890} s={0.95}><Person look={FAMILY[0].look} /></At><At x={1210} y={892} s={0.62}><Person look={FAMILY[2].look} /></At>
      {Gen && ex && <g key={gen}><At x={880} y={906} s={1.05}><Enter from="left"><g className="gp-rumble"><Gen /></g></Enter><At x={ex[0]} y={ex[1]}><Smoke n={force} dark={0.4 + force * 0.05} s={0.7 + force * 0.1} /></At></At></g>}
      {gen && p?.generatorFuelPerWeek && <At x={1255} y={914}><FuelCans band={p.generatorFuelPerWeek} /></At>}
    </g>
  );
}

/* ───── Next morning: the street you described ───── */
export function ResultScene({ profile, answers, promises }: S & { promises: string[] }) {
  const p = answers.power, t = answers.transport, c = answers.cooking;
  const has = (id: string) => promises.includes(id);
  const gen = p?.hasGenerator && p.generatorType !== "none" ? p.generatorType : null;
  const Gen = gen ? GEN[gen as keyof typeof GEN] : null, ex = gen ? EXHAUST[gen as keyof typeof EXHAUST] : null;
  const genCuts = ["gen-hours-reduce", "gen-service", "shift-grid-hours", "small-inverter", "led-bulbs"].filter(has).length;
  const puffs = Math.max(0, 5 - genCuts * 2);
  const solar = Math.max(p?.hasSolarOrInverter ? { 0: 0, 25: 1, 50: 2, 75: 4 }[p.solarCoveragePercent] : 0, has("small-inverter") ? 3 : 0);
  const n = Math.min(profile.householdSize || 1, 5);
  const fuel = has("switch-to-gas") ? "gas-lpg" : c?.mainFuel;
  const Stove = fuel ? STOVE[fuel] : null;
  const mode = has("danfo-more") ? "danfo-brt" : t?.mainMode;
  const trees: [number, number, number][] = [[1520, 806, 0.9], [610, 800, 0.8], [1440, 820, 0.55], [700, 820, 0.5], [1570, 850, 0.7], [560, 850, 0.7]];
  const treeCount = Math.min(trees.length, 1 + promises.length);
  return (
    <g>
      <Ground fill={promises.length > 1 ? "#5DA657" : "#C08A4C"} edge={promises.length > 0 ? "#7CC062" : "#D3A266"} />
      {trees.slice(0, treeCount).map(([x, y, s], i) => <At key={x} x={x} y={y} s={s}><Enter>{i === 1 ? <Palm h={330} /> : <Mango />}</Enter></At>)}
      {p?.hasBorehole && <At x={1420} y={806} s={0.85}><WaterTank /></At>}
      <At x={1060} y={808}><House solar={solar} lit={!!gen && !has("led-bulbs")} /></At>
      {Stove && <g key={fuel}><At x={1405} y={860} s={0.68}><Enter><Stove /></Enter>{fuel && SMOKY[fuel] > 0 && <At y={-90}><Smoke n={3} dark={SMOKY[fuel]} s={0.9} /></At>}</At></g>}
      {Gen && ex && <At x={725} y={866} s={0.8}><Gen />{puffs > 0 && <At x={ex[0]} y={ex[1]}><Smoke n={puffs} dark={0.5} s={0.9} /></At>}</At>}
      {FAMILY.slice(0, n).map((f, i) => <At key={i} x={925 + (i - (n - 1) / 2) * 58} y={862 + (i % 2) * 8} s={f.s * 0.66}><Person look={f.look} wave={promises.length > 0} /></At>)}
      <path d="M-80 884H1680V964H-80Z" fill="#3A4955" /><path d="M-80 884H1680v7H-80Z" fill="#E7D3AC" /><path d="M-80 924H1680" stroke="#fff" strokeOpacity={0.7} strokeWidth={6} strokeDasharray="60 46" /><path d="M-80 964H1680V1100H-80Z" fill="#B7713F" />
      {mode && <g key={mode}><At x={mode === "walk" ? 1160 : 1210} y={948} s={mode === "walk" ? 0.9 : 0.74}><Enter from="left">
        {mode === "own-car" && <Car />}{mode === "ride-hail" && <Car body={C.navy} pin />}{mode === "danfo-brt" && <Danfo />}{mode === "keke" && <Keke />}{mode === "okada" && <Okada />}{mode === "walk" && <Person look={FAMILY[1].look} walking />}
      </Enter></At></g>}
      {has("compost-organic") && <Tufts fill={C.leafDark} list={[[700, 878], [880, 874], [1230, 876], [1330, 872]]} />}
    </g>
  );
}
