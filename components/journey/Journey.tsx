"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useStore } from "@/store/store";
import { World } from "@/components/world/World";
import { calculate } from "@/engine/calculate";
import { DEFAULT_CITIES, NIGERIAN_STATES, STATE_CITIES } from "@/config/questions";
import type { GreenPrintState } from "@/store/state";
import { promiseImpact, selectActions } from "@/engine/recommend";
import { CHAPTERS, visibleSteps, type Beat, type Question } from "./flow";
import { Tile } from "./Tile";
import { ActionsPanel, BreakdownPanel, RevealPanel } from "./Results";

/** Long enough to see the scene answer you before the next question arrives. */
const REACT_MS = 1150;

export function Journey() {
  const s = useStore();
  const [ready, setReady] = useState(false);
  const [dir, setDir] = useState(1);
  const [calm, setCalm] = useState(false);
  const [compact, setCompact] = useState(false);
  const [panelH, setPanelH] = useState(320);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => { Promise.resolve(useStore.persist?.rehydrate()).then(() => setReady(true)); }, []);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 899px)");
    const on = () => setCompact(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const steps = visibleSteps(s.answers);
  const step = steps.find((x) => x.id === s.currentStep) ?? steps[0];

  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPanelH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready]);

  const go = useCallback((delta: 1 | -1) => {
    clearTimeout(timer.current);
    const st = useStore.getState(), list = visibleSteps(st.answers);
    const next = list[list.findIndex((x) => x.id === st.currentStep) + delta];
    if (!next) return;
    if (next.kind === "reading") st.setResult(calculate(st));
    setDir(delta);
    st.setCurrentStep(next.kind === "reading" && delta < 0 ? "beat-power" : next.id);
  }, []);

  useEffect(() => {
    panel.current?.scrollTo({ top: 0 });
    if (step.id !== "welcome") panel.current?.querySelector<HTMLElement>("h1,h2")?.focus({ preventScroll: true });
    return () => clearTimeout(timer.current);
  }, [step.id]);

  const pick = (question: Question, value: string, patch: Record<string, unknown>) => {
    if (question.multi) {
      const cur = (s.answers.cooking?.secondaryFuels ?? []) as string[];
      s.patchAnswers("cooking", { secondaryFuels: (cur.includes(value) ? cur.filter((f) => f !== value) : [...cur, value]) as never });
      return;
    }
    // Changing the main fuel must not leave the same fuel listed as a second one.
    if (question.id === "cook-main") patch = { ...patch, secondaryFuels: (s.answers.cooking?.secondaryFuels ?? []).filter((f) => f !== value), refillFrequency: s.answers.cooking?.refillFrequency };
    s.patchAnswers(question.category, patch as never);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go(1), REACT_MS);
  };

  const committed = s.result ? selectActions(s.result, s.answers, s.rotationSeed).filter((a) => s.plan.addedActions.includes(a.id)) : [];
  const after = s.result ? s.result.totalKgCo2PerYear - promiseImpact(committed, s.result, s.profile.householdSize).kg : 0;
  const haze = step.place === "result" ? Math.max(0, Math.min(1, after / 5000)) * (committed.length ? 0.55 : 1) : step.kind === "beat" && step.id !== "beat-food" ? 0.18 : 0;
  const reset = () => { s.reset(); setDir(-1); };

  if (!ready) return <div className="gp-shell" style={{ background: "#0E8FA3" }} />;

  return (
    <MotionConfig reducedMotion="user">
      <main className={`gp-shell ${calm ? "gp-calm" : ""} ${step.place === "power" ? "gp-night" : ""}`} data-kind={step.kind}>
        <div className="gp-world" style={compact ? { height: `calc(100dvh - ${Math.max(0, panelH - 26)}px)` } : undefined}>
          <World place={step.place} dir={dir} state={s} haze={haze} promises={committed.map((a) => a.id)} compact={compact} aspect={compact ? window.innerWidth / Math.max(160, window.innerHeight - panelH + 26) : undefined}
            onPickState={step.kind === "map" ? (name) => s.setLocation(name, "") : undefined} />
        </div>

        <header className="gp-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} alt="GreenPrint by Feexet" />
          <button type="button" onClick={() => setCalm((v) => !v)} aria-pressed={calm}>{calm ? "Play motion" : "Pause motion"}</button>
        </header>

        <section ref={panel} className="gp-panel">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step.id} initial={{ opacity: 0, x: 24 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 * dir }} transition={{ duration: 0.22 }}>
              {CHAPTERS.some((c) => c.place === step.place) && <DayTrack stepId={step.id} state={s} onBack={() => go(-1)} />}
              {step.kind === "welcome" && <Welcome onNext={() => go(1)} />}
              {step.kind === "map" && <Where onNext={() => go(1)} />}
              {step.kind === "home" && <Household onNext={() => go(1)} />}
              {step.kind === "question" && <Ask question={step} state={s} onPick={pick} onNext={() => { if (!s.answers.cooking?.secondaryFuels) s.patchAnswers("cooking", { secondaryFuels: [] }); if (s.answers.cooking?.mainFuel === "electric" && !s.answers.cooking.refillFrequency) s.patchAnswers("cooking", { refillFrequency: "monthly" }); go(1); }} />}
              {step.kind === "beat" && <BeatPanel beat={step} state={s} onNext={() => go(1)} />}
              {step.kind === "reading" && <Reading onDone={() => go(1)} />}
              {step.kind === "reveal" && s.result && <RevealPanel state={s} result={s.result} onNext={() => go(1)} />}
              {step.kind === "breakdown" && s.result && <BreakdownPanel state={s} result={s.result} onNext={() => go(1)} onBack={() => go(-1)} />}
              {step.kind === "actions" && s.result && <ActionsPanel state={s} result={s.result} onToggle={s.toggleAction} onBack={() => go(-1)} onReset={reset} />}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>
    </MotionConfig>
  );
}

const LOGO = "/logo.svg";

/** Progress as a day: the sun travels from 6 am to 8 pm. */
function DayTrack({ stepId, state, onBack }: { stepId: string; state: GreenPrintState; onBack: () => void }) {
  const list = visibleSteps(state.answers).filter((x) => CHAPTERS.some((c) => c.place === x.place));
  const i = list.findIndex((x) => x.id === stepId), ch = CHAPTERS.findIndex((c) => c.place === list[i].place);
  const inCh = list.filter((x) => x.place === list[i].place), t = (ch + inCh.findIndex((x) => x.id === stepId) / inCh.length) / CHAPTERS.length;
  const night = CHAPTERS[ch].place === "power";
  return (
    <div className="gp-track">
      <button type="button" onClick={onBack} aria-label="Go back"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4L6.5 10l6 6" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg></button>
      <div className="gp-track-line" role="progressbar" aria-valuenow={Math.round(t * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress through the day">
        <motion.i initial={false} animate={{ width: `${t * 100}%` }} /><motion.b initial={false} animate={{ left: `${t * 100}%` }} className={night ? "is-moon" : ""} />
      </div>
      <span><strong>{CHAPTERS[ch].time}</strong> {CHAPTERS[ch].label}</span>
    </div>
  );
}

function Welcome({ onNext }: { onNext: () => void }) {
  const saved = useStore((s) => s.profile.firstName), setFirstName = useStore((s) => s.setFirstName);
  const [name, setName] = useState(saved);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) { setFirstName(name.trim()); onNext(); } }}>
      <h1 tabIndex={-1} className="gp-hero">What does one day of your life leave behind?</h1>
      <p className="gp-lead">Walk through your day, from sunrise to when light goes. We’ll show you what it costs the air, and your pocket.</p>
      <label className="gp-label" htmlFor="first-name">What should we call you?</label>
      <div className="gp-inline">
        <input id="first-name" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" maxLength={30} />
        <button className="gp-btn" disabled={!name.trim()}>Start my day</button>
      </div>
      <p className="gp-small">About 3 minutes. No sign up. Your answers stay on this device.</p>
    </form>
  );
}

function Where({ onNext }: { onNext: () => void }) {
  const { firstName, state, city } = useStore((s) => s.profile), setLocation = useStore((s) => s.setLocation);
  const [text, setText] = useState("");
  const found = text.trim() ? NIGERIAN_STATES.filter((x) => x.toLowerCase().includes(text.trim().toLowerCase())).slice(0, 6) : [];
  const areas = state ? STATE_CITIES[state] ?? DEFAULT_CITIES : [];
  return (
    <div>
      <h2 tabIndex={-1}>{state ? `${state}. Which part?` : `Good morning, ${firstName}. Where are you waking up?`}</h2>
      {!state ? (
        <>
          <p className="gp-lead">Tap your state on the map, or type it.</p>
          <input id="state-search" className="gp-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search for your state" aria-label="Search for your state" onKeyDown={(e) => e.key === "Enter" && found[0] && setLocation(found[0], "")} />
          <div className="gp-chips">{found.map((x) => <button type="button" key={x} onClick={() => setLocation(x, "")}>{x}</button>)}{text.trim() && !found.length && <p className="gp-small">No state matches “{text}”. Check the spelling or use the map.</p>}</div>
        </>
      ) : (
        <>
          <div className="gp-chips" role="radiogroup" aria-label="City or area">{areas.map((x) => <button type="button" role="radio" aria-checked={city === x} data-on={city === x || undefined} key={x} onClick={() => setLocation(state, x)}>{x}</button>)}</div>
          <div className="gp-actions"><button type="button" className="gp-btn" disabled={!city} onClick={onNext}>Continue</button><button type="button" className="gp-link" onClick={() => { setText(""); setLocation("", ""); }}>Change state</button></div>
        </>
      )}
    </div>
  );
}

function Household({ onNext }: { onNext: () => void }) {
  const n = useStore((s) => s.profile.householdSize), set = useStore((s) => s.setHouseholdSize);
  return (
    <div>
      <h2 tabIndex={-1}>Who’s at home with you?</h2>
      <p className="gp-lead">Count everyone who lives there, including you. We share the numbers across all of you.</p>
      <div className="gp-stepper">
        <button type="button" aria-label="One person fewer" disabled={n <= 1} onClick={() => set(n - 1)}>−</button>
        <output aria-live="polite"><b>{n >= 7 ? "7+" : n}</b>{n === 1 ? "Just me" : "people"}</output>
        <button type="button" aria-label="One person more" disabled={n >= 7} onClick={() => set(n + 1)}>+</button>
      </div>
      <button type="button" className="gp-btn gp-wide" onClick={onNext}>Continue</button>
    </div>
  );
}

function Ask({ question, state, onPick, onNext }: { question: Question; state: GreenPrintState; onPick: (q: Question, v: string, p: Record<string, unknown>) => void; onNext: () => void }) {
  const options = question.options(state.answers), sel = question.selected(state.answers);
  const on = (v: string) => (Array.isArray(sel) ? sel.includes(v) : sel === v);
  const count = Array.isArray(sel) ? sel.length : 0;
  return (
    <div>
      <h2 tabIndex={-1} id="gp-q">{question.title}</h2>
      {question.hint && <p className="gp-lead">{question.hint}</p>}
      <div className="gp-grid" data-n={options.length} role={question.multi ? "group" : "radiogroup"} aria-labelledby="gp-q">
        {options.map((o) => <Tile key={o.value} {...o} selected={on(o.value)} multi={question.multi} onClick={() => onPick(question, o.value, o.patch)} />)}
      </div>
      {question.multi && <button type="button" className="gp-btn gp-wide" onClick={onNext}>{count ? "Continue" : "Nothing else"}</button>}
    </div>
  );
}

function BeatPanel({ beat, state, onNext }: { beat: Beat; state: GreenPrintState; onNext: () => void }) {
  return (
    <div>
      <h2 tabIndex={-1} className="gp-beat">{beat.big(state)} <span>{beat.unit}{state.profile.householdSize > 1 ? ", for your whole household" : ""}</span></h2>
      <p className="gp-lead">{beat.text(state)}</p>
      <button type="button" className="gp-btn gp-wide" onClick={onNext}>{beat.next}</button>
    </div>
  );
}

function Reading({ onDone }: { onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => { const t = setTimeout(() => done.current(), 2600); return () => clearTimeout(t); }, []);
  return <div className="gp-reading"><h2 tabIndex={-1}>A new morning. Adding up your day.</h2><div><motion.i initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 2.4, ease: "easeInOut" }} /></div></div>;
}

