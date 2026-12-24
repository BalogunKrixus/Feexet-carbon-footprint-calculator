"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import { FACTORS } from "@/config/factors";
import type { CategoryId, GreenPrintState, Result } from "@/store/state";
import { adviceFor, withPromises, type Advice } from "@/engine/recommend";
import { explain, headline, meaning, picture, strengths } from "@/engine/insights";
import { openReport } from "@/engine/report";
import type { Cutout } from "@/components/world/sizes";
import { ART as SRC } from "@/components/world/pieces";
import { Pic } from "./Pic";
import { formatKg } from "./format";
import { ShareCard } from "./ShareCard";
import { saveReminder } from "./CheckIn";

const FILL: Record<CategoryId, string> = { power: "#05A7B4", transport: "#F2A93B", cooking: "#D9532F", food: "#2F8F55", goods: "#7A4B9C", waste: "#6C818C" };
const PIC: Record<CategoryId, Cutout> = { power: "bulb", transport: "i-danfo", cooking: "pot", food: "basket", goods: "clothes", waste: "wastebag" };

const BackLink = ({ onBack }: { onBack: () => void }) => <button type="button" className="gp-link gp-back" onClick={onBack}>Back</button>;
const Tick = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function RevealPanel({ state, result, onNext }: { state: GreenPrintState; result: Result; onNext: () => void }) {
  const t = result.tonnes, b = FACTORS.benchmarks, good = strengths(state);
  const [n, setN] = useState(0);
  useEffect(() => { const a = animate(0, t, { duration: 1.6, ease: [0.2, 0.7, 0.2, 1], onUpdate: setN }); return () => a.stop(); }, [t]);
  return (
    <div>
      <h2 tabIndex={-1}>{headline(state, result)}</h2>
      <p className="gp-print"><b aria-label={`${t.toFixed(1)}`}>{n.toFixed(1)}</b><span>tonnes of CO₂ in a year, most likely between {result.low.toFixed(1)} and {result.high.toFixed(1)}. Picture {picture(result.kg)}.</span></p>
      <Road you={t} marks={[["Average Nigerian", b.nigeria, "#05A7B4"], ["2030 goal for everyone", b.target2030, "#2F8F55"], ["World average", b.world, "#D9532F"]]} />
      <p className="gp-lead">{meaning(result)}</p>
      {good.length > 0 && <div className="gp-good"><h3>You’re already doing this well</h3><ul>{good.map((g) => <li key={g}><Tick />{g}</li>)}</ul></div>}
      <button type="button" className="gp-btn gp-wide" onClick={onNext}>See where it comes from</button>
    </div>
  );
}

/** The footprint as a distance walked, past the signposts on the way. */
function Road({ you, marks }: { you: number; marks: [string, number, string][] }) {
  const max = Math.max(you, ...marks.map((m) => m[1] * 1.5)), X = (v: number) => 20 + (v / max) * 420;
  const sorted = [...marks].sort((a, b) => a[1] - b[1]);
  return (
    <svg viewBox="0 34 460 170" className="gp-roadchart" role="img" aria-label={`You: ${you} tonnes. ${marks.map((m) => `${m[0]}: ${m[1]} tonnes`).join(". ")}`}>
      <path d="M8 112H452" stroke="#3A4955" strokeWidth={18} strokeLinecap="round" /><path d="M14 112H446" stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} strokeDasharray="12 9" />
      {sorted.map(([label, v, c], i) => {
        // Flags hang to the right, furthest-left lowest, so no pole crosses a label.
        const y = 146 + (sorted.length - 1 - i) * 24;
        return <g key={label}><path d={`M${X(v)} 100V${y + 2}`} stroke={c} strokeWidth={4} /><circle cx={X(v)} cy={112} r={7} fill={c} stroke="#fff" strokeWidth={2.5} /><text x={X(v) + 8} y={y} fontSize={16} fontWeight={500} fill="currentColor">{label} {v.toFixed(1)}</text></g>;
      })}
      <motion.g initial={{ x: X(0) }} animate={{ x: X(you) }} transition={{ duration: 1.6, ease: [0.2, 0.7, 0.2, 1] }}>
        <image href={`${SRC}sandals.webp`} x={-34} y={66} width={68} height={43} /><text y={54} textAnchor={X(you) > 400 ? "end" : X(you) < 60 ? "start" : "middle"} fontSize={18} fontWeight={700} fill="currentColor">You {you.toFixed(1)}</text>
      </motion.g>
    </svg>
  );
}

export function BreakdownPanel({ state, result, onNext, onBack }: { state: GreenPrintState; result: Result; onNext: () => void; onBack: () => void }) {
  const first = result.categories[0];
  const [open, setOpen] = useState<string | null>(first?.category ?? null);
  return (
    <div>
      <BackLink onBack={onBack} />
      <h2 tabIndex={-1}>{first.label} is {first.share >= 50 ? "over half" : first.share >= 40 ? "nearly half" : first.share >= 30 ? "about a third" : "the biggest slice"} of it</h2>
      <p className="gp-lead">Tap any part to see what’s behind it.</p>
      <ul className="gp-bars">
        {result.categories.map((c, i) => (
          <li key={c.category}>
            <button type="button" aria-expanded={open === c.category} onClick={() => setOpen(open === c.category ? null : c.category)}>
              <Pic n={PIC[c.category]} />
              <span className="gp-bar-body"><span className="gp-bar-head"><b>{c.label}</b><span>{formatKg(c.kg)}</span></span>
                <span className="gp-bar"><motion.i style={{ background: FILL[c.category] }} initial={{ width: 0 }} animate={{ width: `${Math.max(1.5, (c.kg / (first.kg || 1)) * 100)}%` }} transition={{ duration: 0.8, delay: i * 0.07 }} /></span></span>
            </button>
            {open === c.category && (
              <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {result.lines.filter((l) => l.category === c.category).sort((a, b) => b.kg - a.kg).map((l) => <div key={l.id}><dt>{l.label}<span>{formatKg(l.kg)}</span></dt><dd>{explain(l, state)}</dd></div>)}
              </motion.dl>
            )}
          </li>
        ))}
      </ul>
      <button type="button" className="gp-btn gp-wide" onClick={onNext}>What can I change?</button>
    </div>
  );
}

const WHEN = { week: "Start this week", months: "In the next few months", bigger: "A bigger move" };
const ACT: Record<string, Cutout> = {
  "gen-curfew": "gen1", "gen-size": "gen2", "gen-service": "gen2", "gen-outside": "gen1", "heavy-on-grid": "bulb", "battery-night": "panel1", "roof-solar": "panels", "estate-solar": "panels", "more-solar": "panels", "solar-care": "panel1",
  "ac-24": "bulb", "ac-inverter": "bulb", "cool-home": "bulb", standby: "bulb", "solar-pump": "tank", "pump-timing": "tank",
  "one-less-trip": "i-redcar", carpool: "i-redcar", tyres: "i-redcar", idle: "i-redcar", "next-car": "i-navycar", "work-home": "phone", "short-walk": "sandals", helmet: "i-okada", "interstate-bus": "bus", train: "bus", "fewer-flights": "plane", "one-flight": "plane",
  "gas-main": "cylinder", "gas-more": "gas", "better-stove": "charcoal", "cook-air": "pot", "dry-wood": "wood", "gas-flame": "gas", induction: "electric",
  "meat-swap": "beanplate", "meat-once": "beanplate", "smaller-cut": "beefplate", "no-food-waste": "pot", "own-bowl": "takeaway", "home-greens": "seedling", "balcony-greens": "seedling",
  "keep-phone": "phone", "uk-used": "phone", "e-waste": "phone", "sort-food": "seedling", "stop-burning": "wastebag",
};
const PAGE = 6;

export function ActionsPanel({ state, result, onToggle, onBack, onReset }: { state: GreenPrintState; result: Result; onToggle: (id: string) => void; onBack: () => void; onReset: () => void }) {
  const all = adviceFor(state, result), chosen = state.plan.addedActions, mine = all.filter((a) => chosen.includes(a.id));
  const after = withPromises(state, result, mine.map((a) => a.id));
  const [topic, setTopic] = useState<CategoryId | "all">("all"), [shown, setShown] = useState(PAGE);
  const [share, setShare] = useState(false);
  const shareBtn = useRef<HTMLButtonElement>(null);
  const list = topic === "all" ? all : all.filter((a) => a.category === topic), left = list.length - shown;
  const topics = result.categories.filter((c) => all.some((a) => a.category === c.category));
  return (
    <div>
      <BackLink onBack={onBack} />
      <h2 tabIndex={-1}>Ideas for your life, {state.profile.firstName}</h2>
      <p className="gp-lead">Chosen from your answers. Pick what you’ll really do and watch your home change.</p>
      <div className="gp-tally" aria-live="polite">
        <div><b>{after.tonnes.toFixed(1)}</b><span>tonnes a year{mine.length ? `, from ${result.tonnes.toFixed(1)}` : " today"}</span></div>
        {mine.length > 0 && <div><b>{mine.length}</b><span>{mine.length === 1 ? "promise" : "promises"} made</span></div>}
      </div>
      <div className="gp-chips" role="group" aria-label="Show ideas about">
        {[["all", "For you"] as const, ...topics.map((c) => [c.category, c.label] as const)].map(([id, label]) => <button type="button" key={id} aria-pressed={topic === id} data-on={topic === id || undefined} onClick={() => { setTopic(id); setShown(PAGE); }}>{label}</button>)}
      </div>
      <ul className="gp-acts">
        {list.slice(0, shown).map((a) => <Idea key={a.id} a={a} on={chosen.includes(a.id)} pic={ACT[a.id] ?? PIC[a.category]} onClick={() => onToggle(a.id)} />)}
      </ul>
      {left > 0 && <button type="button" className="gp-more" onClick={() => setShown(shown + PAGE)}>Show {Math.min(left, PAGE)} more {left === 1 ? "idea" : "ideas"}</button>}
      {mine.length > 0 && <button type="button" className="gp-more" onClick={() => saveReminder(state.profile.firstName, mine.map((a) => a.title))}>Remind me in 30 days</button>}
      <button ref={shareBtn} type="button" className="gp-btn gp-wide" onClick={() => setShare(true)}>Share my GreenPrint</button>
      <div className="gp-foot">
        <button type="button" className="gp-link" onClick={() => openReport(state, result, mine.length ? mine : all.slice(0, PAGE), mine.length > 0)}>Download report</button>
        <a className="gp-link" href="https://chat.whatsapp.com/KFoflVZTi2ZLx1EShJ74gG" target="_blank" rel="noopener noreferrer">Join the community</a>
        <button type="button" className="gp-link" onClick={onReset}>Start over</button>
      </div>
      <p className="gp-small">Your footprint is an estimate from your answers. The report lists every source. State map from svg-maps, CC BY 4.0.</p>
      {share && <ShareCard state={state} result={result} promises={mine} after={after.tonnes} onClose={() => { setShare(false); shareBtn.current?.focus(); }} />}
    </div>
  );
}

function Idea({ a, on, pic, onClick }: { a: Advice; on: boolean; pic: Cutout; onClick: () => void }) {
  return (
    <li>
      <button type="button" aria-pressed={on} data-on={on || undefined} onClick={onClick}>
        <Pic n={pic} />
        <span>
          <b>{a.title}</b><small>{a.why}</small>
          <AnimatePresence initial={false}>{on && <motion.small className="gp-first" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}><strong>First step:</strong> {a.first}</motion.small>}</AnimatePresence>
          <em>{WHEN[a.when]}. {a.good ?? `Takes off about ${formatKg(a.kg)} a year`}.</em>
        </span>
        <span className="gp-tick" aria-hidden="true"><Tick /></span>
      </button>
    </li>
  );
}
