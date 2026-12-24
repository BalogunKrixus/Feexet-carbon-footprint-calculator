"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { CategoryId, GreenPrintState, Result } from "@/store/state";
import { adviceFor, withPromises, type Advice } from "@/engine/recommend";
import { openReport } from "@/engine/report";
import { ART, type Sprite } from "@/components/guide/cast";
import { Img } from "@/components/guide/Stage";
import { formatKg } from "./format";
import { ShareCard } from "./ShareCard";
import { saveReminder } from "./CheckIn";
import { Roll } from "./Journey";

const PIC: Record<CategoryId, Sprite> = { power: "bulb", transport: "danfo", cooking: "gas", food: "basket", goods: "shopper", waste: "binbag" };

const BackLink = ({ onBack }: { onBack: () => void }) => <button type="button" className="gp-link gp-back" onClick={onBack}>Back</button>;
const Tick = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>;
const kilos = formatKg;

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
      <h2 tabIndex={-1}>Every idea for you, {state.profile.firstName}</h2>
      <p className="gp-lead">Choose the ones you’ll really do, and watch my cloud shrink.</p>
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
