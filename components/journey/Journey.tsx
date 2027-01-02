"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, animate, motion } from "framer-motion";
import nigeria from "@svg-maps/nigeria";
import { useStore } from "@/store/store";
import { NIGERIAN_STATES } from "@/config/questions";
import { FACTORS } from "@/config/factors";
import { strengths } from "@/engine/insights";
import { calculate, categoryKg } from "@/engine/calculate";
import { withPromises } from "@/engine/recommend";
import type { GreenPrintState, HomeType } from "@/store/state";
import { ART, NAME, type Act, type Place, type Sprite } from "@/components/guide/cast";
import { BuiltBy, Logo } from "@/components/Logo";
import { Img, Stage, preload } from "@/components/guide/Stage";
import { CHAPTERS, ENDING, hello, visibleSteps, type Beat, type Option, type Question, type Step } from "./flow";
import { Consent } from "./Consent";
import { needsAsking, useSharing, useVisit } from "./sync";
import { CheckInPanel, isDue } from "./CheckIn";
import { ActionsPanel } from "./Results";
import { Compare, Finish, Good, Ideas, Means, PART, Parts, Reveal } from "./Ending";
import { formatKg } from "./format";

/** Long enough to enjoy what he does and read what he says. Tapping Next skips it. */
const REACT_MS = 2300;
/** How big the cloud over his head is for a yearly footprint, 0 to 1. Area follows the weight. */
export const cloudSize = (kg: number, full: number) => Math.min(1, Math.sqrt(kg / full));
const FULL_YEAR = 9000, FULL_PART = 3500;

export function Journey() {
  const s = useStore();
  const [ready, setReady] = useState(false);
  /** What he is doing because of the last thing you did. */
  const [act, setAct] = useState<Act | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [party, setParty] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const main = useRef<HTMLElement>(null);

  useEffect(() => { Promise.resolve(useStore.persist?.rehydrate()).then(() => { const st = useStore.getState(); /* Saved results are worked out again, so a corrected factor reaches people who come back. */ if (st.result) st.setResult(calculate(st)); if (needsAsking(st)) st.setCurrentStep("consent"); else if (st.result && isDue(st)) st.setCurrentStep("checkin"); setReady(true); }); }, []);

  const steps = visibleSteps(s.answers).filter((x) => x.kind !== "good" || strengths(s).length > 0), at = Math.max(0, steps.findIndex((x) => x.id === s.currentStep)), step = steps[at];
  useVisit(ready, step);
  useSharing(ready, step);

  const go = useCallback((delta: 1 | -1) => {
    clearTimeout(timer.current);
    const st = useStore.getState(), list = visibleSteps(st.answers).filter((x) => x.kind !== "good" || strengths(st).length > 0);
    const next = list[list.findIndex((x) => x.id === st.currentStep) + delta];
    if (!next) return;
    if (next.kind === "reading") st.setResult(calculate(st));
    setAct(null); setLeaving(false);
    st.setCurrentStep(next.kind === "reading" && delta < 0 ? "consent" : next.id);
  }, []);
  const jump = (id: string) => { clearTimeout(timer.current); setAct(null); setLeaving(false); s.setCurrentStep(id); };

  /** Let him react, then move on. */
  const react = useCallback((a: Act) => { setAct(a); setLeaving(true); clearTimeout(timer.current); timer.current = setTimeout(() => go(1), REACT_MS); }, [go]);

  useEffect(() => {
    main.current?.querySelector(".gp-scroll")?.scrollTo({ top: 0 });
    if (step.id !== "welcome") main.current?.querySelector<HTMLElement>("h1,h2")?.focus({ preventScroll: true });
    const ahead = steps.slice(at, at + 3).flatMap((x): (Sprite | undefined)[] => x.kind === "question" ? [x.act.pose, x.act.prop, ...x.options(s.answers).flatMap((o) => [o.act.pose, o.act.prop, o.art])] : []);
    preload(["walk", ...ahead, ...(at < 3 ? (["wave", "delight", "present", "ready"] as Sprite[]) : []), ...(step.kind === "question" || step.kind === "beat" ? (["lift", "strain", "cloud"] as Sprite[]) : []), ...(step.place === "power" ? (["notes", "jump", "proud", "car", "globe", "present", "bulb", "danfo", "basket", "shopper", "binbag"] as Sprite[]) : [])]);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.id]);

  const pick = (question: Question, o: Option) => {
    if (question.multi) {
      const cur = (s.answers.cooking?.secondaryFuels ?? []) as string[], on = !cur.includes(o.value);
      s.patchAnswers("cooking", { secondaryFuels: (on ? [...cur, o.value] : cur.filter((f) => f !== o.value)) as never });
      setAct(on ? o.act : null);
      return;
    }
    // Changing the main fuel must not leave the same fuel listed as a second one.
    const patch = question.id === "cook-main" ? { ...o.patch, secondaryFuels: (s.answers.cooking?.secondaryFuels ?? []).filter((f) => f !== o.value) } : o.patch;
    if (question.category === "profile") s.setHomeType(o.value as HomeType); else s.patchAnswers(question.category, patch as never);
    react(o.act);
  };

  const soFar = useMemo(() => calculate(s).kg, [s]);
  if (!ready) return <div className="gp-shell" data-place="hello" />;

  const promises = s.plan.addedActions, after = s.result ? withPromises(s, s.result, promises) : undefined;
  const scene = sceneFor(step, s, act, after?.tonnes);
  const results = step.kind === "actions" || step.kind === "checkin";

  return (
    <MotionConfig reducedMotion="user">
      <main ref={main} className="gp-shell" data-place={step.place} data-kind={step.kind} data-options={step.kind === "question" ? step.options(s.answers).length : undefined}>
        {!results && <header className="gp-top">
          {at > 1 && step.kind !== "reading" ? <button type="button" className="gp-round" onClick={() => go(-1)} aria-label="Go back"><Chevron /></button> : <Logo />}
          {step.place === "hello" && <BuiltBy />}
          {CHAPTERS.includes(step.place) && <Progress steps={steps} at={at} />}
          {ENDING.includes(step.kind) && <Dots n={steps.filter((x) => ENDING.includes(x.kind)).length} at={steps.filter((x) => ENDING.includes(x.kind)).findIndex((x) => x.id === step.id)} />}
          {CHAPTERS.includes(step.place) && <SoFar kg={soFar} />}
        </header>}

        <div className="gp-scroll">
          <Stage place={step.place} act={scene.act} results={results} cloud={scene.cloud} confetti={party} label={`${NAME}, your guide`}>
            {results && <span className="st-logo"><Logo /></span>}
            {step.kind === "map" && <MapPick value={s.profile.state} onPick={(name) => { s.setLocation(name, ""); react({ pose: "delight", say: hello(name) }); }} />}
          </Stage>

          <section className="gp-side">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step.id} className="gp-step" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                {step.kind === "welcome" && <Talk title={<>Hi! I’m {NAME}.</>} big><p>Cooking, moving around, putting on the gen… it all leaves carbon in the air. Let’s work out your carbon footprint together.</p></Talk>}
                {step.kind === "welcome" && <div className="gp-do"><button type="button" className="gp-btn" onClick={() => go(1)}>Let’s go</button><p className="gp-small">About 4 minutes. No sign-up. Your answers stay on this device unless you choose to share them. <a href="/privacy" target="_blank">Privacy</a>, <a href="#about">about the calculator</a></p></div>}

                {step.kind === "name" && <Name act={act} onType={(a) => setAct(a)} onDone={(n) => { s.setFirstName(n); react({ pose: "delight", say: `${n}! Lovely name. Nice to meet you.` }); }} onNext={() => go(1)} busy={leaving} />}

                {step.kind === "map" && <Where act={act} name={s.profile.firstName} busy={leaving} onNext={() => go(1)} onPick={(n) => { s.setLocation(n, ""); react({ pose: "delight", say: hello(n) }); }} picked={s.profile.state} />}

                {step.kind === "home" && <Household onNext={() => go(1)} />}

                {step.kind === "question" && <Ask question={step} state={s} act={act} busy={leaving} onPick={pick} onNext={() => { if (step.multi && !s.answers.cooking?.secondaryFuels) s.patchAnswers("cooking", { secondaryFuels: [] }); go(1); }} />}

                {step.kind === "beat" && <BeatPanel beat={step} state={s} onNext={() => go(1)} />}
                {step.kind === "consent" && <Consent onNext={() => go(1)} />}
                {step.kind === "reading" && <Reading name={s.profile.firstName} onDone={() => go(1)} />}
                {step.kind === "reveal" && s.result && <Reveal state={s} result={s.result} onNext={() => go(1)} />}
                {step.kind === "means" && s.result && <Means state={s} result={s.result} onNext={() => go(1)} />}
                {step.kind === "compare" && s.result && <Compare state={s} result={s.result} onNext={() => go(1)} />}
                {step.kind === "good" && s.result && <Good state={s} result={s.result} onNext={() => go(1)} />}
                {step.kind === "parts" && s.result && <Parts state={s} result={s.result} onNext={() => go(1)} onAct={setAct} />}
                {step.kind === "ideas" && s.result && <Ideas state={s} result={s.result} onNext={() => go(1)} onToggle={s.toggleAction} onCheer={(on) => { clearTimeout(timer.current); if (on) { setParty(Date.now()); setAct({ pose: "jump" }); timer.current = setTimeout(() => setAct(null), 1500); } else setAct(null); }} />}
                {step.kind === "finish" && s.result && <Finish state={s} result={s.result} onAll={() => jump("actions")} onIdeas={() => jump("ideas")} onReset={() => { s.reset(); setAct(null); }} />}
                {step.kind === "actions" && s.result && <ActionsPanel state={s} result={s.result} onToggle={(id) => { const on = !promises.includes(id); s.toggleAction(id); if (on) { setParty(Date.now()); setAct({ pose: "jump" }); clearTimeout(timer.current); timer.current = setTimeout(() => setAct(null), 1500); } }} onBack={() => go(-1)} onReset={() => { s.reset(); setAct(null); }} />}
                {step.kind === "checkin" && s.result && <CheckInPanel state={s} result={s.result} onAnswer={(k) => setAct({ pose: k === "yes" ? "jump" : k === "partly" ? "thumbs" : "ready" })} onDone={(a) => { s.checkIn(a); setAct(null); s.setCurrentStep("actions"); }} />}
              </motion.div>
            </AnimatePresence>
          </section>
        </div>
      </main>
    </MotionConfig>
  );
}

const Chevron = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4L6.5 10l6 6" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** Where he is and what he is doing, on every screen. */
function sceneFor(step: Step, s: GreenPrintState, act: Act | null, after?: number): { act: Act; cloud?: number } {
  if (step.kind === "beat") { const kg = categoryKg(s, step.category); return { act: { pose: kg > 700 ? "strain" : "lift" }, cloud: cloudSize(kg, FULL_PART) }; }
  if (step.kind === "consent") return { act: { pose: "present", prop: "globe" } };
  if (step.kind === "reading") return { act: { pose: "notes" } };
  if (step.kind === "means") return { act: { pose: "car", fx: "drive" } };
  if (step.kind === "compare") return { act: { pose: "present", prop: "globe" } };
  if (step.kind === "good") return { act: { pose: "proud" } };
  if (step.kind === "parts" && s.result) return { act: act ?? PART[s.result.categories[0].category] };
  if (step.kind === "finish" && after !== undefined) return { act: { pose: s.plan.addedActions.length ? "lift" : "ready" }, cloud: s.plan.addedActions.length ? cloudSize(after * 1000, FULL_YEAR) : undefined };
  if (step.kind === "reveal" && s.result) return { act: { pose: s.result.tonnes > FACTORS.benchmarks.target2030 ? "strain" : "lift" }, cloud: cloudSize(s.result.kg, FULL_YEAR) };
  if ((step.kind === "actions" || step.kind === "ideas") && after !== undefined) return act ? { act } : { act: { pose: after > FACTORS.benchmarks.target2030 ? "strain" : "lift" }, cloud: cloudSize(after * 1000, FULL_YEAR) };
  if (act) return { act };
  if (step.kind === "question") return { act: step.act };
  return { act: { pose: ({ welcome: "wave", name: "ready", map: "present", home: "ready", checkin: "wave" } as Record<string, Sprite>)[step.kind] ?? "ready" } };
}

/** One bar per part of the day, so the end is always in sight. */
function Progress({ steps, at }: { steps: Step[]; at: number }) {
  const parts = CHAPTERS.map((c) => { const mine = steps.map((x, i) => [x, i] as const).filter(([x]) => x.place === c); const done = mine.filter(([, i]) => i < at).length; return { c, fill: done / mine.length }; });
  const inside = steps.filter((x) => CHAPTERS.includes(x.place)), n = inside.findIndex((x) => x.id === steps[at].id);
  return <div className="gp-progress" role="progressbar" aria-label="Your progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((n / inside.length) * 100)}>{parts.map((p) => <i key={p.c}><b style={{ transform: `scaleX(${p.fill})` }} /></i>)}</div>;
}

const Dots = ({ n, at }: { n: number; at: number }) => <div className="gp-progress gp-dots" role="progressbar" aria-label="Your result" aria-valuemin={1} aria-valuemax={n} aria-valuenow={at + 1}>{Array.from({ length: n }, (_, i) => <i key={i}><b style={{ transform: `scaleX(${i <= at ? 1 : 0})` }} /></i>)}</div>;

/** A number that rolls to its new value. */
export function Roll({ to, from = to, show }: { to: number; from?: number; show: (n: number) => string }) {
  const [n, setN] = useState(from), last = useRef(from);
  useEffect(() => { const a = animate(last.current, to, { duration: 0.9, ease: [0.2, 0.7, 0.2, 1], onUpdate: (v) => { last.current = v; setN(v); } }); return () => a.stop(); }, [to]);
  return <>{show(n)}</>;
}

/** The running total. It is the same sum the last page shows, so the two always match. */
function SoFar({ kg }: { kg: number }) {
  return (
    <span className="gp-sofar" data-empty={!kg || undefined} title="Your carbon so far, for a year">
      <motion.img key={kg} src={`${ART}cloud.webp`} alt="" initial={{ scale: 1.45 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 10 }} />
      <span><b><Roll to={kg} show={formatKg} /></b><small>so far</small></span>
    </span>
  );
}

/** His speech bubble. The question sits in it, and so does what he says back. */
export function Talk({ title, children, big, say }: { title: ReactNode; children?: ReactNode; big?: boolean; say?: string }) {
  return (
    <div className="gp-talk" data-say={say ? true : undefined}>
      <h2 tabIndex={-1} id="gp-q" data-big={big} className={say ? "gp-away" : undefined}>{title}</h2>
      <div className={say ? "gp-away" : undefined}>{children}</div>
      <p className="gp-say" role="status">{say && <motion.span key={say} initial={{ opacity: 0, scale: 0.86 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}>{say}</motion.span>}</p>
    </div>
  );
}

const NextButton = ({ busy, onClick, label = "Next" }: { busy?: boolean; onClick: () => void; label?: string }) => <button type="button" className="gp-btn" data-busy={busy || undefined} style={{ "--ms": `${REACT_MS}ms` } as CSSProperties} onClick={onClick}><span>{label}</span></button>;

function Name({ act, busy, onType, onDone, onNext }: { act: Act | null; busy: boolean; onType: (a: Act | null) => void; onDone: (n: string) => void; onNext: () => void }) {
  const [name, setName] = useState(useStore.getState().profile.firstName);
  const good = name.trim();
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (busy) onNext(); else if (good) onDone(good); }}>
      <Talk title="First things first. What’s your name?" say={act?.say} />
      <div className="gp-do">
        <input id="first-name" className="gp-input" aria-label="Your first name" autoComplete="given-name" autoCapitalize="words" value={name} maxLength={24} placeholder="Type your first name" readOnly={busy}
          onChange={(e) => { setName(e.target.value); onType(e.target.value.trim() ? { pose: "think" } : null); }} />
        <button className="gp-btn" disabled={!good} data-busy={busy || undefined} style={{ "--ms": `${REACT_MS}ms` } as CSSProperties}><span>{busy ? "Next" : "That’s me"}</span></button>
      </div>
    </form>
  );
}

const MAP_NAME: Record<string, string> = { "Federal Capital Territory": "FCT (Abuja)", Nassarawa: "Nasarawa" };
const SHAPES = nigeria.locations.map((l) => ({ name: MAP_NAME[l.name] ?? l.name, path: l.path }));
function MapPick({ value, onPick }: { value: string; onPick: (s: string) => void }) {
  const chosen = SHAPES.find((x) => x.name === value);
  return (
    <motion.svg className="st-map" viewBox={nigeria.viewBox} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 16, delay: 0.25 }} aria-hidden="true">
      <g transform="translate(0 9)" fill="#2F9AA4">{SHAPES.map((x) => <path key={x.name} d={x.path} />)}</g>
      {SHAPES.map((x) => <path key={x.name} d={x.path} className="st-state" onClick={() => onPick(x.name)}><title>{x.name}</title></path>)}
      {chosen && <motion.path key={chosen.name} d={chosen.path} fill="#FF7A5C" stroke="#fff" strokeWidth={3} strokeLinejoin="round" initial={{ y: 0 }} animate={{ y: -9 }} transition={{ type: "spring", stiffness: 300, damping: 9 }} pointerEvents="none" />}
    </motion.svg>
  );
}

const COMMON = ["Lagos", "FCT (Abuja)", "Rivers", "Oyo", "Kano", "Ogun"];
function Where({ act, name, picked, busy, onPick, onNext }: { act: Act | null; name: string; picked: string; busy: boolean; onPick: (s: string) => void; onNext: () => void }) {
  const [text, setText] = useState(""), [had] = useState(!!picked);
  const t = text.trim().toLowerCase(), found = busy && !t && !COMMON.includes(picked) ? [picked, ...COMMON.slice(0, 5)] : t ? NIGERIAN_STATES.filter((x) => x.toLowerCase().includes(t)).sort((a, b) => +b.toLowerCase().startsWith(t) - +a.toLowerCase().startsWith(t)).slice(0, 6) : COMMON;
  return (
    <div>
      <Talk title={`So, ${name}, which state do you live in?`} say={act?.say} />
      <div className="gp-do">
        <input id="state-search" className="gp-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search, or tap the map" aria-label="Search for your state" onKeyDown={(e) => e.key === "Enter" && found[0] && t && onPick(found[0])} />
        <div className="gp-chips" role="group" aria-label="States">{found.map((x) => <button type="button" key={x} aria-pressed={picked === x} data-on={picked === x || undefined} data-busy={(busy && picked === x) || undefined} style={{ "--ms": `${REACT_MS}ms` } as CSSProperties} onClick={() => (busy && picked === x ? onNext() : onPick(x))}><span>{x}</span></button>)}{t && !found.length && <p className="gp-small">I can’t find “{text}”. Check the spelling, or tap the map.</p>}</div>
        {had && !busy && <NextButton onClick={onNext} />}
      </div>
    </div>
  );
}

function Household({ onNext }: { onNext: () => void }) {
  const n = useStore((s) => s.profile.householdSize), set = useStore((s) => s.setHouseholdSize);
  return (
    <div>
      <Talk title="How many of you live at home?"><p>Count yourself too. You all share the light and the cooking.</p></Talk>
      <div className="gp-do">
        <div className="gp-stepper">
          <button type="button" aria-label="One person fewer" disabled={n <= 1} onClick={() => set(n - 1)}>−</button>
          <output aria-live="polite"><motion.b key={n} initial={{ scale: 1.35 }} animate={{ scale: 1 }}>{n >= 12 ? "12+" : n}</motion.b><span>{n === 1 ? "just me" : "people"}</span></output>
          <button type="button" aria-label="One person more" disabled={n >= 12} onClick={() => set(n + 1)}>+</button>
        </div>
        <NextButton onClick={onNext} label={n === 1 ? "I live alone" : `${n >= 12 ? "12 or more" : n} of us`} />
      </div>
    </div>
  );
}

function Ask({ question, state, act, busy, onPick, onNext }: { question: Question; state: GreenPrintState; act: Act | null; busy: boolean; onPick: (q: Question, o: Option) => void; onNext: () => void }) {
  const hint = typeof question.hint === "function" ? question.hint(state.answers) : question.hint;
  const options = question.options(state.answers), sel = question.selected(state.answers, state);
  // Coming back to an answered question offers Next. A first answer moves on by itself, so nothing on the page shifts.
  const [fresh] = useState(sel === undefined);
  const on = (v: string) => (Array.isArray(sel) ? sel.includes(v) : sel === v), some = Array.isArray(sel) ? sel.length > 0 : sel !== undefined;
  return (
    <div>
      <Talk title={typeof question.title === "string" ? question.title : question.title(state.answers)} say={act?.say}>{hint && <p>{hint}</p>}</Talk>
      <div className="gp-do">
        <div className="gp-opts" data-n={options.length} data-two={options.every((o) => o.art) || options.length > 4 || undefined} role={question.multi ? "group" : "radiogroup"} aria-labelledby="gp-q">
          {options.map((o, i) => (
            <motion.button key={o.value} type="button" role={question.multi ? "checkbox" : "radio"} aria-checked={on(o.value)} data-on={on(o.value) || undefined} data-busy={(busy && !question.multi && on(o.value)) || undefined} className="gp-opt" style={{ "--ms": `${REACT_MS}ms` } as CSSProperties} onClick={() => (busy && !question.multi && on(o.value) ? onNext() : onPick(question, o))}
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.045, type: "spring", stiffness: 320, damping: 24 }} whileTap={{ scale: 0.96 }}>
              {o.art && <span className="gp-opt-art" aria-hidden="true"><Img n={o.art} /></span>}
              <span className="gp-opt-text">{o.label}{o.note && <small>{o.note}</small>}</span>
              <span className="gp-tick" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg></span>
            </motion.button>
          ))}
        </div>
        {(question.multi || (some && !busy && !fresh)) && <NextButton onClick={onNext} label={question.multi && !some ? "Nothing else" : "Next"} />}
      </div>
    </div>
  );
}

function BeatPanel({ beat, state, onNext }: { beat: Beat; state: GreenPrintState; onNext: () => void }) {
  return (
    <div>
      <Talk title={<span className="gp-big">{beat.big(state)} <small>{beat.unit}</small></span>}><p>{beat.text(state)}</p></Talk>
      <div className="gp-do"><button type="button" className="gp-btn" onClick={onNext}>{beat.next}</button></div>
    </div>
  );
}

function Reading({ name, onDone }: { name: string; onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => { const t = setTimeout(() => done.current(), 3000); return () => clearTimeout(t); }, []);
  return <div><Talk title={`One moment, ${name}…`}><p>Carry the one… plus the danfo… plus the pot of rice…</p></Talk><div className="gp-do"><div className="gp-load"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.8, ease: "easeInOut" }} /></div></div></div>;
}

export type { Place };
