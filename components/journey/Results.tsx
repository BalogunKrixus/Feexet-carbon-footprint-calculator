"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import type { GreenPrintState, Result } from "@/store/state";
import { promiseImpact, selectActions } from "@/engine/recommend";
import { generateAndPrintReport } from "@/engine/report";
import { FuelStock } from "@/components/world/scenes";
import { Basket, C, Car, Bulb, Danfo, FAMILY, GenMid, GenSmall, House, JerryCan, LightDial, Mango, Person, Phone, Pot, Shirt, ShopBag, WeekPlates } from "@/components/world/art";
import { formatKg, formatNaira } from "./format";
import { ShareCard } from "./ShareCard";

const FILL: Record<string, string> = { power: C.teal, transport: C.amber, cooking: C.coral, food: C.leaf, goods: "#7A4B9C", waste: C.steelDark };
const ART: Record<string, { art: React.ReactNode; box: [number, number] }> = {
  power: { art: <GenSmall />, box: [130, 100] }, transport: { art: <Car />, box: [310, 134] }, cooking: { art: <Pot />, box: [164, 80] },
  food: { art: <Basket />, box: [144, 98] }, goods: { art: <ShopBag />, box: [110, 132] }, waste: { art: <WasteBag />, box: [110, 104] },
};
function WasteBag() { return <g><path d="M-44 0Q-56 -52 -14 -80H14Q56 -52 44 0Z" fill={C.ink} /><path d="M-14 -80L-24 -98H24L14 -80Z" fill={C.steelDark} /><path d="M-26 -20Q-30 -44 -12 -58" stroke="#fff" strokeOpacity={0.3} strokeWidth={6} fill="none" strokeLinecap="round" /></g>; }
const Mini = ({ k }: { k: string }) => { const { art, box: [w, h] } = ART[k]; return <svg viewBox={`${-w / 2} ${-h} ${w} ${h + 6}`} aria-hidden="true">{art}</svg>; };

const BackLink = ({ onBack }: { onBack: () => void }) => <button type="button" className="gp-link gp-back" onClick={onBack}>Back</button>;

function verdict(t: number, b: Result["benchmarks"]): string {
  if (t <= b.fairShare) return `That’s within the fair share of ${b.fairShare.toFixed(1)} tonnes that keeps warming to 1.5°C. Hold it there.`;
  if (Math.abs(t - b.localTypical) < 0.15) return `That’s about typical for ${b.localLabel}, and above the fair share of ${b.fairShare.toFixed(1)} tonnes that keeps warming to 1.5°C.`;
  if (t < b.localTypical) return `That’s below what’s typical in ${b.localLabel}, but above the fair share of ${b.fairShare.toFixed(1)} tonnes.`;
  if (t <= b.globalAverage) return `That’s above what’s typical in ${b.localLabel}, and still under the world average.`;
  return `That’s above the world average of ${b.globalAverage.toFixed(1)} tonnes. There’s a lot you can bring down.`;
}

export function RevealPanel({ state, result, onNext }: { state: GreenPrintState; result: Result; onNext: () => void }) {
  const t = result.totalTonnesCo2PerYear, b = result.benchmarks;
  const [n, setN] = useState(0);
  useEffect(() => { const a = animate(0, t, { duration: 1.6, ease: [0.2, 0.7, 0.2, 1], onUpdate: setN }); return () => a.stop(); }, [t]);
  // Only what is spent on fuel and electricity. Food and shopping costs are rough proxies.
  const energy = result.perCategory.filter((c) => ["power", "transport", "cooking"].includes(c.category)).reduce((s, c) => s + c.nairaPerYear, 0);
  return (
    <div>
      <h2 tabIndex={-1} className="gp-score"><span>{state.profile.firstName}, your GreenPrint is</span><b aria-label={`${t}`}>{n.toFixed(1)}</b><span>tonnes of CO₂ a year</span></h2>
      <p className="gp-lead">{verdict(t, b)}</p>
      <Road you={t} marks={[["Fair share", b.fairShare, C.leaf], [b.localLabel, b.localTypical, C.teal], ["World average", b.globalAverage, C.coral]]} />
      <div className="gp-money"><svg viewBox="-60 -100 120 106" aria-hidden="true"><JerryCan /></svg><p><b>{formatNaira(energy)}</b> a year is your share of the fuel and electricity behind it. That’s about {formatNaira(energy / 12)} every month.</p></div>
      <button type="button" className="gp-btn gp-wide" onClick={onNext}>See where it comes from</button>
    </div>
  );
}

/** Your number as a distance walked, past the signposts you would pass on the way. */
function Road({ you, marks }: { you: number; marks: [string, number, string][] }) {
  const max = Math.max(you, ...marks.map((m) => m[1] * 1.5)), X = (v: number) => 20 + (v / max) * 420;
  const sorted = [...marks].sort((a, b) => a[1] - b[1]);
  return (
    <svg viewBox="0 0 460 204" className="gp-roadchart" role="img" aria-label={`You: ${you} tonnes. ${marks.map((m) => `${m[0]}: ${m[1]} tonnes`).join(". ")}`}>
      <path d="M8 112H452" stroke="#3A4955" strokeWidth={18} strokeLinecap="round" /><path d="M14 112H446" stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} strokeDasharray="12 9" />
      {sorted.map(([label, v, c], i) => {
        // Flags hang to the right, furthest-left lowest, so no pole crosses a label.
        const low = 146 + (sorted.length - 1 - i) * 24;
        return <g key={label}><path d={`M${X(v)} 100V${low + 2}`} stroke={c} strokeWidth={4} /><circle cx={X(v)} cy={112} r={7} fill={c} stroke="#fff" strokeWidth={2.5} /><text x={X(v) + 8} y={low} fontSize={16} fontWeight={500} fill="currentColor">{label} {v.toFixed(1)}</text></g>;
      })}
      <motion.g initial={{ x: X(0) }} animate={{ x: X(you) }} transition={{ duration: 1.6, ease: [0.2, 0.7, 0.2, 1] }}>
        <g transform="translate(0 110) scale(.42)"><Person look={FAMILY[1].look} walking /></g><text y={22} textAnchor={X(you) > 400 ? "end" : X(you) < 60 ? "start" : "middle"} fontSize={18} fontWeight={700} fill="currentColor">You {you.toFixed(1)}</text>
      </motion.g>
    </svg>
  );
}

const WHY: Record<string, string> = {
  power: "Every litre of generator petrol becomes about 2.3 kg of CO₂. Diesel is heavier still.",
  transport: "Petrol burned on the road, plus longer trips and flights.",
  cooking: "What burns under the pot. Charcoal, firewood and kerosene also fill the room with smoke.",
  food: "Beef and goat produce far more greenhouse gas per meal than chicken, fish or beans.",
  goods: "Making new clothes and electronics. We didn’t ask about this, so it’s a typical amount.",
  waste: "Rubbish that’s dumped, buried or burned. We didn’t ask about this, so it’s a typical amount.",
};

export function BreakdownPanel({ state, result, onNext, onBack }: { state: GreenPrintState; result: Result; onNext: () => void; onBack: () => void }) {
  const [open, setOpen] = useState<string | null>(result.dominantDriver);
  const top = result.perCategory[0].kgCo2PerYear || 1;
  return (
    <div>
      <BackLink onBack={onBack} />
      <h2 tabIndex={-1}>{result.dominantDriverLabel} is your biggest, at {result.perCategory[0].sharePercent}%</h2>
      <p className="gp-lead">{state.profile.householdSize > 1 ? "This is your share of the household." : "This is all yours."} Tap any one to see why.</p>
      <ul className="gp-bars">
        {result.perCategory.map((c, i) => (
          <li key={c.category}>
            <button type="button" aria-expanded={open === c.category} onClick={() => setOpen(open === c.category ? null : c.category)}>
              <Mini k={c.category} />
              <span className="gp-bar-body"><span className="gp-bar-head"><b>{c.label}</b><span>{formatKg(c.kgCo2PerYear)}</span></span>
                <span className="gp-bar"><motion.i style={{ background: FILL[c.category] }} initial={{ width: 0 }} animate={{ width: `${Math.max(1.5, (c.kgCo2PerYear / top) * 100)}%` }} transition={{ duration: 0.8, delay: i * 0.07 }} /></span></span>
            </button>
            {open === c.category && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{WHY[c.category]}{["power", "transport", "cooking"].includes(c.category) && c.nairaPerYear > 0 && ` It costs you about ${formatNaira(c.nairaPerYear)} a year.`}</motion.p>}
          </li>
        ))}
      </ul>
      <button type="button" className="gp-btn gp-wide" onClick={onNext}>Clean up my street</button>
    </div>
  );
}

const EFFORT = { low: "Easy win", medium: "Some effort", high: "Big move" };
const ACT: Record<string, { art: React.ReactNode; box: [number, number] }> = {
  "small-inverter": { art: <House solar={3} />, box: [580, 260] }, "danfo-more": { art: <Danfo />, box: [360, 220] }, "switch-to-gas": { art: <FuelStock />, box: [100, 132] }, "firewood-gas": { art: <FuelStock />, box: [100, 132] },
  "led-bulbs": { art: <Bulb />, box: [100, 124] }, "shift-grid-hours": { art: <LightDial hours={6} />, box: [140, 136] }, "gen-service": { art: <GenMid />, box: [200, 156] }, "buy-okrika": { art: <Shirt />, box: [150, 124] }, "repair-electronics": { art: <Phone />, box: [80, 124] },
  "compost-organic": { art: <Mango />, box: [250, 256] }, "less-beef": { art: <WeekPlates n={2} />, box: [190, 124] }, "reduce-car-trips": { art: <Person look={FAMILY[1].look} walking />, box: [120, 180] }, "local-food": { art: <Basket />, box: [144, 98] },
};

export function ActionsPanel({ state, result, onToggle, onBack, onReset }: { state: GreenPrintState; result: Result; onToggle: (id: string) => void; onBack: () => void; onReset: () => void }) {
  const actions = selectActions(result, state.answers, state.rotationSeed);
  const mine = actions.filter((a) => state.plan.addedActions.includes(a.id)), hs = state.profile.householdSize;
  const gain = promiseImpact(mine, result, hs), after = (result.totalKgCo2PerYear - gain.kg) / 1000;
  const [share, setShare] = useState(false);
  const shareBtn = useRef<HTMLButtonElement>(null);
  return (
    <div>
      <BackLink onBack={onBack} />
      <h2 tabIndex={-1}>Clean up your street</h2>
      <p className="gp-lead">Pick what you’ll really do and watch what happens outside.</p>
      <div className="gp-tally" aria-live="polite">
        <div><b>{after.toFixed(1)}</b><span>tonnes a year{mine.length ? `, down from ${result.totalTonnesCo2PerYear.toFixed(1)}` : " today"}</span></div>
        {mine.length > 0 && gain.naira > 0 && <div><b>{formatNaira(gain.naira)}</b><span>a year back in your pocket</span></div>}
      </div>
      <ul className="gp-acts">
        {actions.map((a) => {
          const on = mine.includes(a), g = promiseImpact([a], result, hs), v = ACT[a.id] ?? ART[a.category], [w, h] = v.box;
          return (
            <li key={a.id}>
              <button type="button" aria-pressed={on} data-on={on || undefined} onClick={() => onToggle(a.id)}>
                <svg viewBox={`${-w / 2} ${-h} ${w} ${h + 6}`} aria-hidden="true">{v.art}</svg>
                <span><b>{a.title}</b><small>{a.description}</small><em>{EFFORT[a.effort]}. Saves you {formatKg(g.kg)}{g.naira > 0 ? ` and ${formatNaira(g.naira)}` : ""} a year.</em></span>
                <span className="gp-tick" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              </button>
            </li>
          );
        })}
      </ul>
      <button ref={shareBtn} type="button" className="gp-btn gp-wide" onClick={() => setShare(true)}>Share my street</button>
      <div className="gp-foot">
        <button type="button" className="gp-link" onClick={() => generateAndPrintReport(state, result, actions, state.plan.addedActions)}>Download report</button>
        <a className="gp-link" href="https://chat.whatsapp.com/KFoflVZTi2ZLx1EShJ74gG" target="_blank" rel="noopener noreferrer">Join the community</a>
        <button type="button" className="gp-link" onClick={onReset}>Start over</button>
      </div>
      <p className="gp-small">State map from svg-maps, CC BY 4.0.</p>
      {share && <ShareCard state={state} result={result} promises={mine} after={after} onClose={() => { setShare(false); shareBtn.current?.focus(); }} />}
    </div>
  );
}
