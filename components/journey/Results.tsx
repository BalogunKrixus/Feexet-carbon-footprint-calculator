"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FACTORS } from "@/config/factors";
import type { CategoryId, GreenPrintState, Result } from "@/store/state";
import { adviceFor, withPromises, type Advice } from "@/engine/recommend";
import { explain, fairShare, headline, meaning, picture, strengths, trees } from "@/engine/insights";
import { openReport } from "@/engine/report";
import { ART, type Sprite } from "@/components/guide/cast";
import { Img } from "@/components/guide/Stage";
import { formatKg } from "./format";
import { ShareCard } from "./ShareCard";
import { saveReminder } from "./CheckIn";
import { Roll } from "./Journey";

const FILL: Record<CategoryId, string> = { power: "#F5B32B", transport: "#4CA9E0", cooking: "#FF7A5C", food: "#2F9E5B", goods: "#9A7BE0", waste: "#7C909C" };
const PIC: Record<CategoryId, Sprite> = { power: "bulb", transport: "danfo", cooking: "gas", food: "basket", goods: "shopper", waste: "binbag" };

const BackLink = ({ onBack }: { onBack: () => void }) => <button type="button" className="gp-link gp-back" onClick={onBack}>Back</button>;
const Tick = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>;
const kilos = formatKg;

export function RevealPanel({ state, result, onNext }: { state: GreenPrintState; result: Result; onNext: () => void }) {
  const t = result.tonnes, b = FACTORS.benchmarks, good = strengths(state);
  const marks: [string, number, boolean?][] = ([["You", t, true], ["Average Nigerian", b.nigeria], ["2030 goal for everyone", b.target2030], ["World average", b.world]] as [string, number, boolean?][]).sort((x, y) => x[1] - y[1]);
  const max = Math.max(...marks.map((m) => m[1]));
  return (
    <div className="gp-sheet">
      <h2 tabIndex={-1}>{headline(state, result)}</h2>
      <p className="gp-total"><b><Roll to={t} show={(n) => n.toFixed(1)} /></b><span>tonnes of carbon a year<small>That’s {kilos(result.kg)}. Most likely between {result.low.toFixed(1)} and {result.high.toFixed(1)} tonnes.</small></span></p>

      <h3>What that means</h3>
      <ul className="gp-facts">
        <li><Img n="car" /><span>Like <b>{picture(result.kg)}</b></span></li>
        <li><Img n="tree" /><span>As much as <b>{trees(result.kg).toLocaleString("en-NG")} grown trees</b> take in over a year</span></li>
        <li><Img n="globe" /><span>It’s <b>{fairShare(result)}</b></span></li>
      </ul>

      <h3>Next to other people</h3>
      <ul className="gp-ladder" aria-label="Tonnes a year">
        {marks.map(([label, v, me], i) => <li key={label} data-me={me || undefined}><span>{label}</span><i><motion.b initial={{ scaleX: 0 }} animate={{ scaleX: v / max }} transition={{ duration: 0.8, delay: 0.3 + i * 0.1, ease: [0.2, 0.7, 0.2, 1] }} /></i><strong>{v.toFixed(1)}</strong></li>)}
      </ul>
      <p className="gp-lead">{meaning(result)}</p>

      {good.length > 0 && <div className="gp-good"><h3>You’re already doing this well</h3><ul>{good.map((g) => <li key={g}><Tick />{g}</li>)}</ul></div>}
      <button type="button" className="gp-btn" onClick={onNext}>Show me where it comes from</button>
    </div>
  );
}

export function BreakdownPanel({ state, result, onNext, onBack }: { state: GreenPrintState; result: Result; onNext: () => void; onBack: () => void }) {
  const first = result.categories[0];
  const [open, setOpen] = useState<string | null>(first?.category ?? null);
  return (
    <div className="gp-sheet">
      <BackLink onBack={onBack} />
      <h2 tabIndex={-1}>{first.label} is {first.share >= 50 ? "over half" : first.share >= 40 ? "nearly half" : first.share >= 30 ? "about a third" : "the biggest slice"} of it</h2>
      <p className="gp-lead">Tap any part and I’ll tell you what’s behind it.</p>
      <div className="gp-stack" aria-hidden="true">{result.categories.map((c) => <motion.i key={c.category} style={{ background: FILL[c.category] }} initial={{ flexGrow: 0 }} animate={{ flexGrow: Math.max(c.share, 1) }} transition={{ duration: 0.8 }} />)}</div>
      <ul className="gp-parts">
        {result.categories.map((c) => (
          <li key={c.category} data-open={open === c.category || undefined}>
            <button type="button" aria-expanded={open === c.category} onClick={() => setOpen(open === c.category ? null : c.category)}>
              <span className="gp-parts-pic" style={{ background: `${FILL[c.category]}33` }}><Img n={PIC[c.category]} /></span>
              <span className="gp-parts-name"><b>{c.label}</b><small><i style={{ background: FILL[c.category] }} />{c.share}%</small></span>
              <strong>{kilos(c.kg)}</strong>
            </button>
            <AnimatePresence initial={false}>{open === c.category && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: "hidden" }}>
                <dl>{result.lines.filter((l) => l.category === c.category).sort((a, b) => b.kg - a.kg).map((l) => <div key={l.id}><dt>{l.label}<span>{kilos(l.shown ?? l.kg)}</span></dt><dd>{explain(l, state)}</dd></div>)}</dl>
              </motion.div>
            )}</AnimatePresence>
          </li>
        ))}
        <li className="gp-sum"><span>Everything together</span><strong>{kilos(result.kg)}</strong></li>
      </ul>
      <button type="button" className="gp-btn" onClick={onNext}>What can I change?</button>
    </div>
  );
}

const WHEN = { week: "Start this week", months: "In the next few months", bigger: "A bigger move" };
const IDEA_PIC: Record<string, Sprite> = {
  "gen-curfew": "sleep", "gen-size": "gen2", "gen-service": "gen2", "gen-outside": "gen1", "heavy-on-grid": "bulb", "battery-night": "lantern", "roof-solar": "sunbathe", "estate-solar": "panel", "more-solar": "panel", "solar-care": "panel",
  "ac-24": "breeze", "ac-inverter": "ac", "cool-home": "bungalow", standby: "bulb", led: "bulb", "solar-pump": "panel", "pump-timing": "gen1",
  "one-less-trip": "car", carpool: "carfull", tyres: "car", idle: "car", "next-car": "car", "transit-day": "danfo", "work-home": "notes", "short-walk": "bicycle", helmet: "okada", "interstate-bus": "bus", train: "bus", "fewer-flights": "plane", "one-flight": "plane",
  "gas-main": "cylinder", "gas-more": "gas", "better-stove": "coal", "cook-air": "stir", "dry-wood": "bundle", "gas-flame": "gas", induction: "electric",
  "meat-swap": "beans", "meat-once": "beans", "smaller-cut": "beef", "no-food-waste": "eat", "own-bowl": "takeaway", "home-greens": "plant", "balcony-greens": "plant",
  "keep-phone": "selfie", "uk-used": "phone", "e-waste": "phone", "sort-food": "bins", "stop-burning": "bins",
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
    <div className="gp-sheet">
      <BackLink onBack={onBack} />
      <h2 tabIndex={-1}>Help me put some of this down, {state.profile.firstName}</h2>
      <p className="gp-lead">I picked these from your answers. Choose the ones you’ll really do, and watch my cloud shrink.</p>
      <div className="gp-tally" aria-live="polite">
        <span><b><Roll to={after.kg} show={kilos} /></b><small>{mine.length ? `a year, was ${kilos(result.kg)}` : "a year today"}</small></span>
        <motion.img src={`${ART}cloud.webp`} alt="" initial={false} animate={{ scale: Math.max(0.4, Math.sqrt(after.kg / (result.kg || 1))) }} transition={{ type: "spring", stiffness: 260, damping: 9 }} />
        <span data-dim={!mine.length || undefined}><b>{mine.length ? <>−{kilos(result.kg - after.kg)}</> : "0"}</b><small>{mine.length === 1 ? "with 1 promise" : `with ${mine.length} promises`}</small></span>
      </div>
      <div className="gp-chips" role="group" aria-label="Show ideas about">
        {[["all", "For you"] as const, ...topics.map((c) => [c.category, c.label] as const)].map(([id, label]) => <button type="button" key={id} aria-pressed={topic === id} data-on={topic === id || undefined} onClick={() => { setTopic(id); setShown(PAGE); }}>{label}</button>)}
      </div>
      <ul className="gp-ideas">
        {list.slice(0, shown).map((a) => <Idea key={a.id} a={a} on={chosen.includes(a.id)} pic={IDEA_PIC[a.id] ?? PIC[a.category]} onClick={() => onToggle(a.id)} />)}
      </ul>
      {left > 0 && <button type="button" className="gp-more" onClick={() => setShown(shown + PAGE)}>Show {Math.min(left, PAGE)} more {left === 1 ? "idea" : "ideas"}</button>}
      {mine.length > 0 && <button type="button" className="gp-more" onClick={() => saveReminder(state.profile.firstName, mine.map((a) => a.title))}>Remind me in 30 days</button>}
      <button ref={shareBtn} type="button" className="gp-btn" onClick={() => setShare(true)}>Share my GreenPrint</button>
      <div className="gp-foot">
        <button type="button" className="gp-link" onClick={() => openReport(state, result, mine.length ? mine : all.slice(0, PAGE), mine.length > 0)}>Download report</button>
        <a className="gp-link" href="https://chat.whatsapp.com/KFoflVZTi2ZLx1EShJ74gG" target="_blank" rel="noopener noreferrer">Join the community</a>
        <button type="button" className="gp-link" onClick={onReset}>Start over</button>
      </div>
      <p className="gp-small">Promises on the same source overlap, so the total can come to a little less than the ideas added one by one. Your footprint is an estimate from your answers, and the report lists every source. State map from svg-maps, CC BY 4.0.</p>
      {share && <ShareCard state={state} result={result} promises={mine} after={after} onClose={() => { setShare(false); shareBtn.current?.focus(); }} />}
    </div>
  );
}

function Idea({ a, on, pic, onClick }: { a: Advice; on: boolean; pic: Sprite; onClick: () => void }) {
  return (
    <li>
      <button type="button" aria-pressed={on} data-on={on || undefined} onClick={onClick}>
        <span className="gp-idea-pic" aria-hidden="true"><Img n={pic} /></span>
        <span className="gp-idea-text">
          <b>{a.title}</b><span>{a.why}</span>
          <AnimatePresence initial={false}>{on && <motion.span className="gp-first" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}><strong>First step:</strong> {a.first}</motion.span>}</AnimatePresence>
          <em>{WHEN[a.when]}. {a.good ?? `Takes off about ${formatKg(a.kg)} a year`}.</em>
        </span>
        <span className="gp-tick" aria-hidden="true"><Tick /></span>
      </button>
    </li>
  );
}
