"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { FACTORS } from "@/config/factors";
import type { CategoryId, GreenPrintState, Result } from "@/store/state";
import { adviceFor, withPromises, type Advice } from "@/engine/recommend";
import { explain, fairShare, headline, picture, strengths, trees } from "@/engine/insights";
import { openReport } from "@/engine/report";
import type { Act } from "@/components/guide/cast";
import { BuiltBy } from "@/components/Logo";
import { formatKg } from "./format";
import { ShareCard } from "./ShareCard";
import { saveReminder } from "./CheckIn";
import { Roll, Talk } from "./Journey";

/** The ending, told the way the questions were: one thought on a screen, and never a page to scroll. */
interface Props { state: GreenPrintState; result: Result; onNext: () => void }
const Next = ({ onClick, children }: { onClick: () => void; children: string }) => <button type="button" className="gp-btn" onClick={onClick}>{children}</button>;
const Tick = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function Reveal({ state, result: r, onNext }: Props) {
  return (
    <div>
      <Talk title={<span className="gp-big"><Roll from={0} to={r.tonnes} show={(n) => n.toFixed(1)} /> tonnes <small>of carbon a year. This is your cloud, {state.profile.firstName}.</small></span>}><p>That’s {formatKg(r.kg)}, most likely between {r.low.toFixed(1)} and {r.high.toFixed(1)} tonnes.</p></Talk>
      <div className="gp-do"><Next onClick={onNext}>What does that mean?</Next></div>
    </div>
  );
}

export function Means({ result: r, onNext }: Props) {
  return (
    <div>
      <Talk title={`That’s like ${picture(r.kg)}`}><p>It takes about {trees(r.kg).toLocaleString("en-NG")} grown trees a whole year to take that in.</p></Talk>
      <div className="gp-do"><Next onClick={onNext}>Is that a lot?</Next></div>
    </div>
  );
}

export function Compare({ result: r, onNext }: Props) {
  const b = FACTORS.benchmarks, inside = r.tonnes <= b.target2030;
  const marks = ([["You", r.tonnes], ["Average Nigerian", b.nigeria], ["2030 goal", b.target2030], ["World average", b.world]] as [string, number][]).sort((x, y) => x[1] - y[1]), max = marks[3][1];
  return (
    <div>
      <Talk title={`It’s ${fairShare(r)}`}><p>{inside ? "You’re inside the goal. Let’s keep it that way." : "The Nigerian average is low because many homes have no car, generator or AC. We can bring yours down together."}</p><p className="gp-note">A guide, not an exact match: Nigeria’s figure counts all emissions in the country, shared out per person.</p></Talk>
      <div className="gp-do">
        <ul className="gp-ladder gp-card-white" aria-label="Tonnes of carbon a year">
          {marks.map(([label, v], i) => <li key={label} data-me={label === "You" || undefined}><span>{label}</span><i><motion.b initial={{ scaleX: 0 }} animate={{ scaleX: v / max }} transition={{ duration: 0.8, delay: 0.25 + i * 0.12, ease: [0.2, 0.7, 0.2, 1] }} /></i><strong>{v.toFixed(1)}</strong></li>)}
        </ul>
        <Next onClick={onNext}>Next</Next>
      </div>
    </div>
  );
}

export function Good({ state, onNext }: Props) {
  return (
    <div>
      <Talk title="First, look what you’re already doing well" />
      <div className="gp-do">
        <ul className="gp-wins gp-card-white">{strengths(state).map((g, i) => <motion.li key={g} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.18 }}><Tick />{g}</motion.li>)}</ul>
        <Next onClick={onNext}>What about the rest?</Next>
      </div>
    </div>
  );
}

export const PART: Record<CategoryId, Act> = { power: { pose: "bulb" }, transport: { pose: "danfo" }, cooking: { pose: "stir", prop: "gas", fx: "steam" }, food: { pose: "basket" }, goods: { pose: "shopper" }, waste: { pose: "binbag" } };

export function Parts({ state, result: r, onNext, onAct }: Props & { onAct: (a: Act) => void }) {
  const [open, setOpen] = useState<CategoryId | null>(null);
  const top = open && r.lines.filter((l) => l.category === open).sort((a, b) => b.kg - a.kg)[0];
  return (
    <div>
      <Talk title={top ? `${top.label}: ${formatKg(top.shown ?? top.kg)}` : headline(state, r)}><p>{top ? explain(top, state) : "Tap any part and I’ll explain it."}</p></Talk>
      <div className="gp-do">
        <div className="gp-tiles">
          {r.categories.map((c) => (
            <button type="button" key={c.category} aria-pressed={open === c.category} data-on={open === c.category || undefined} onClick={() => { setOpen(c.category); onAct(PART[c.category]); }}>
              <b>{c.label}</b><small>{formatKg(c.kg)}</small><i aria-hidden="true"><em style={{ width: `${Math.max(3, c.share)}%` }} /></i>
            </button>
          ))}
        </div>
        <p className="gp-sumline"><span>All together</span><b>{formatKg(r.kg)}</b></p>
        <Next onClick={onNext}>What can I do about it?</Next>
      </div>
    </div>
  );
}

export const DECK = 5;
const WHEN = { week: "You can start this week", months: "Give it a few months", bigger: "This one’s a bigger move" };

/** Five ideas, one at a time. Each yes makes the cloud smaller. */
export function Ideas({ state, result: r, onNext, onToggle, onCheer }: Props & { onToggle: (id: string) => void; onCheer: (on: boolean) => void }) {
  const [deck] = useState<Advice[]>(() => adviceFor(state, r).slice(0, DECK));
  const [i, setI] = useState(0), [yes, setYes] = useState(false);
  const a = deck[i], last = i === deck.length - 1, chosen = state.plan.addedActions.includes(a.id);
  const on = () => { setYes(false); onCheer(false); if (last) onNext(); else setI(i + 1); };
  return (
    <div>
      <motion.div key={`${a.id}${yes}`} initial={{ opacity: 0, x: yes ? 0 : 26 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }}>
        {yes ? <Talk title="Yes! Here’s your first step"><p>{a.first}</p></Talk>
          : <Talk title={a.title}><p>{a.why}</p><p className="gp-saves">{a.good ?? `Takes off about ${formatKg(a.kg)} a year`}. {WHEN[a.when]}.</p></Talk>}
      </motion.div>
      <div className="gp-do">
        {yes ? <Next onClick={on}>{last ? "I’m ready" : "Next idea"}</Next> : (
          <div className="gp-pair">
            <button type="button" className="gp-btn gp-soft" onClick={() => { if (chosen) onToggle(a.id); on(); }}>Not for me</button>
            <button type="button" className="gp-btn" onClick={() => { if (!chosen) onToggle(a.id); setYes(true); onCheer(true); }}>I’ll do it</button>
          </div>
        )}
        <p className="gp-small gp-count">Idea {i + 1} of {deck.length}</p>
      </div>
    </div>
  );
}

export function Finish({ state, result: r, onAll, onIdeas, onReset }: Omit<Props, "onNext"> & { onAll: () => void; onIdeas: () => void; onReset: () => void }) {
  const all = adviceFor(state, r), mine = all.filter((a) => state.plan.addedActions.includes(a.id)), after = withPromises(state, r, mine.map((a) => a.id));
  const [share, setShare] = useState(false), shareBtn = useRef<HTMLButtonElement>(null), n = mine.length, name = state.profile.firstName;
  return (
    <div>
      {n ? <Talk title={<span className="gp-big">{r.tonnes.toFixed(1)} to {after.tonnes.toFixed(1)} <small>tonnes a year, with {n} {n === 1 ? "promise" : "promises"}</small></span>}><p>That’s {formatKg(r.kg - after.kg)} lighter. I’m proud of you, {name}!</p></Talk>
        : <Talk title={`Nothing picked yet, ${name}`}><p>That’s all right. Even one small idea makes my cloud lighter.</p></Talk>}
      <div className="gp-do">
        {n ? <button ref={shareBtn} type="button" className="gp-btn" onClick={() => setShare(true)}>Share my GreenPrint</button> : <Next onClick={onIdeas}>Show me the ideas again</Next>}
        <div className="gp-after">
          {n > 0 && <button type="button" onClick={() => saveReminder(name, mine.map((a) => a.title))}>Remind me in 30 days</button>}
          <button type="button" onClick={onAll}>See all {all.length} ideas</button>
          <button type="button" onClick={() => openReport(state, r, n ? mine : all.slice(0, 6), n > 0)}>Full report</button>
          <button type="button" onClick={onReset}>Start over</button>
        </div>
        <p className="gp-end"><BuiltBy /><a className="gp-by" href="/privacy"><b>Privacy</b></a></p>
      </div>
      {share && <ShareCard state={state} result={r} promises={mine} after={after} onClose={() => { setShare(false); shareBtn.current?.focus(); }} />}
    </div>
  );
}
