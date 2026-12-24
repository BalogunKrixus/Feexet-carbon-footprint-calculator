"use client";

import { createContext, useCallback, useContext, useMemo, useState, type CSSProperties, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import nigeria from "@svg-maps/nigeria";
import { Img } from "@/components/guide/Stage";
import type { Sprite } from "@/components/guide/cast";
import type { StateRow } from "@/lib/server/insights";
import { margin } from "@/lib/stats";
import { HIDDEN, LOOK, day, isShare, nameOf, num, people, show, topicOf, type Data, type Look, type Metric, type Topic } from "./view";
import css from "./dashboard.module.css";

/* ───────── One tooltip for the whole page. It follows the pointer, or sits by whatever has keyboard focus. ───────── */
interface Tip { x: number; y: number; big: string; small: string; more?: string }
type On = PointerEvent<Element> | FocusEvent<Element>;
const TipContext = createContext<(e: On | null, big?: string, small?: string, more?: string) => void>(() => {});
export function Tips({ children }: { children: ReactNode }) {
  const [tip, setTip] = useState<Tip | null>(null);
  const set = useCallback((e: On | null, big = "", small = "", more?: string) => {
    if (!e) return setTip(null);
    const r = e.currentTarget.getBoundingClientRect(), at = "clientX" in e ? { x: e.clientX, y: e.clientY } : { x: r.left + r.width / 2, y: r.top };
    setTip({ x: Math.min(Math.max(at.x, 130), window.innerWidth - 130), y: at.y, big, small, more });
  }, []);
  return <TipContext value={set}>{children}{tip && <div className={css.tip} data-low={tip.y < 110 || undefined} style={{ left: tip.x, top: tip.y }} aria-hidden="true"><b>{tip.big}</b><span>{tip.small}</span>{tip.more && <small>{tip.more}</small>}</div>}</TipContext>;
}
export function useTip() {
  const set = useContext(TipContext);
  return useCallback((big: string, small: string, more?: string) => ({ onPointerMove: (e: On) => set(e, big, small, more), onPointerLeave: () => set(null), onFocus: (e: On) => set(e, big, small, more), onBlur: () => set(null) }), [set]);
}
const tint = (t: Topic) => ({ "--hue": LOOK[t].hue, "--deep": LOOK[t].deep, "--tint": LOOK[t].tint }) as CSSProperties;

export function Card({ title, sub, topic = "Footprint", side, wide, children }: { title: string; sub?: string; topic?: Topic; side?: ReactNode; wide?: boolean; children: ReactNode }) {
  return <section className={css.card} data-wide={wide || undefined} style={tint(topic)}><header><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>{side}</header>{children}</section>;
}
export function Pick<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return <label className={css.pick}><span>{label}</span><select value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
}

export interface Row { id: string; label: string; value: number | null; text: string; art?: Sprite; more?: string; /** Half the width of the chance line. */ give?: number; /** Where everyone else sits. */ mark?: number | null; on?: boolean }
/** `whole` is for shares of people: the full width of the track is 100%. Otherwise the longest bar fills the width. */
export function Bars({ rows, whole, onPick, verb }: { rows: Row[]; whole?: boolean; onPick?: (id: string) => void; verb?: string }) {
  const tip = useTip(), max = whole ? 1 : Math.max(...rows.map((r) => Math.max((r.value ?? 0) + (r.give ?? 0), r.mark ?? 0)), 1e-6), at = (v: number) => `${Math.min(Math.max(v / max, 0), 1) * 100}%`;
  if (!rows.length) return <p className={css.quiet}>Nothing yet.</p>;
  return (
    <ul className={css.bars} data-whole={whole || undefined}>{rows.map((r) => {
      const hover = tip(r.value == null ? HIDDEN : r.text, r.label, r.more);
      const inner = <>
        {r.art && <Img n={r.art} className={css.thumb} />}<span className={css.barLabel}>{r.label}</span><strong>{r.value == null ? <small>{HIDDEN}</small> : r.text}</strong>
        <span className={css.track}><i style={{ width: at(r.value ?? 0) }} />{r.value != null && !!r.give && <u style={{ left: at(r.value - r.give), right: `calc(100% - ${at(r.value + r.give)})` }} />}{r.mark != null && <s style={{ left: at(r.mark) }} />}</span></>;
      return <li key={r.id} data-art={r.art ? "" : undefined}>{onPick ? <button type="button" aria-pressed={!!r.on} aria-label={`${r.label}: ${r.value == null ? HIDDEN : r.text}${verb ? `. ${verb}` : ""}`} onClick={() => onPick(r.id)} {...hover}>{inner}</button> : <div {...hover}>{inner}</div>}</li>;
    })}</ul>
  );
}

/** Light to dark in one hue, passing through the subject's own colour so the middle stays clear. */
const shade = (l: Look, v: number) => (v < 0.65 ? `color-mix(in oklab, ${l.hue} ${Math.round(8 + (v / 0.65) * 92)}%, ${l.tint})` : `color-mix(in oklab, ${l.deep} ${Math.round(((v - 0.65) / 0.35) * 100)}%, ${l.hue})`);

/* ───────── Map: point to read, press to open a state ───────── */
const MAP_NAME: Record<string, string> = { "Federal Capital Territory": "FCT (Abuja)", Nassarawa: "Nasarawa" };
export function StateMap({ data, metric, options, onMetric, onOnly }: { data: Data; metric: Metric; options: readonly (readonly [Metric, string])[]; onMetric: (m: Metric) => void; onOnly: (state: string) => void }) {
  const tip = useTip(), [picked, setPicked] = useState<string | null>(null), chosen = picked ?? data.filter.state ?? null, topic = topicOf(metric, data.indicators), look = LOOK[topic];
  const byName = useMemo(() => new Map(data.states.map((s) => [s.state, s])), [data.states]);
  const ranked = useMemo(() => data.states.filter((s) => s[metric] != null).sort((a, b) => b[metric]! - a[metric]!), [data.states, metric]), top = Math.max(ranked[0]?.[metric] ?? 0, 0.01);
  const hiddenCount = data.states.length - ranked.length;
  return (
    <Card wide topic={topic} title="Across the states" sub="Press a state to see it against everyone else." side={options.length > 1 ? <Pick label="Show" value={metric} options={options} onChange={onMetric} /> : undefined}>
      <div className={css.mapGrid}>
        <div>
          <svg viewBox={nigeria.viewBox} className={css.map} role="img" aria-label={`Map of Nigeria: ${nameOf(metric, data.indicators)}. The list beside it has the same figures.`}>
            {[...nigeria.locations].sort((a, b) => Number((MAP_NAME[a.name] ?? a.name) === chosen) - Number((MAP_NAME[b.name] ?? b.name) === chosen)).map((l) => {
              const name = MAP_NAME[l.name] ?? l.name, s = byName.get(name), v = s?.[metric] ?? null;
              return <path key={l.id} d={l.path} data-on={name === chosen || undefined} data-none={v == null || undefined} style={v == null ? undefined : { fill: shade(look, v / top) }} onClick={() => setPicked(name === picked ? null : name)} {...tip(s ? (v == null ? HIDDEN : show(metric, v)) : "Nobody yet", name, s?.n != null ? people(s.n) : undefined)} />;
            })}
          </svg>
          <p className={css.scale}><span>{isShare(metric) ? "0%" : "0"}</span><i style={{ background: `linear-gradient(90deg, ${shade(look, 0)}, ${look.hue} 65%, ${look.deep})` }} /><span>{show(metric, top)}</span><em />{hiddenCount ? "Nobody yet, or too few to show" : "Nobody yet"}</p>
        </div>
        {chosen ? <StatePanel key={chosen} name={chosen} row={byName.get(chosen)} data={data} metric={metric} onBack={() => setPicked(null)} onOnly={onOnly} /> : (
          <div className={css.panel}><h3>{nameOf(metric, data.indicators)}</h3>
            <div className={css.rank}><Bars whole={isShare(metric)} onPick={setPicked} verb="Open this state" rows={ranked.map((s) => ({ id: s.state, label: s.state, value: s[metric], text: show(metric, s[metric]), more: `${people(s.n)}${isShare(metric) && s.n ? `, ± ${Math.ceil(margin(s[metric]!, s.n) * 100)} from chance alone` : ""}`, mark: data.everyone[metric] }))} /></div>
            <p className={css.key}><s />Everyone together, {show(metric, data.everyone[metric])}</p>
          </div>
        )}
      </div>
    </Card>
  );
}
function StatePanel({ name, row, data, metric, onBack, onOnly }: { name: string; row?: StateRow; data: Data; metric: Metric; onBack: () => void; onOnly: (s: string) => void }) {
  const topic = topicOf(metric, data.indicators), list = topic === "Footprint" ? data.indicators.filter((i) => ["low_light", "generator_no_solar", "smoky_cooking", "own_car", "waste_unsafe"].includes(i.id)) : data.indicators.filter((i) => i.topic === topic), sweep = data.sweep.find((s) => s.state === name), only = data.filter.state === name;
  return (
    <div className={css.panel} aria-live="polite">
      <div className={css.panelTop}><h3>{name}</h3>{!only && <button type="button" className={css.text} onClick={onBack}>{data.filter.state ? `Back to ${data.filter.state}` : "All states"}</button>}</div>
      {row?.n == null ? <p className={css.quiet}>{row ? "Too few people here to show without pointing to someone." : "Nobody from here has shared their answers yet."}</p> : <>
        <p className={css.facts}><span><b>{num(row.n)}</b> {row.n === 1 ? "person" : "people"}</span><span><b>{show("kg", row.kg)}</b> each a year</span></p>
        {row.n < 30 && <p className={css.small}>Fewer than 30 people, so treat these as a hint only.</p>}
        <Bars whole rows={list.map((i) => ({ id: i.id, label: i.label, value: row[i.id], text: show(i.id, row[i.id]), give: margin(row[i.id] ?? 0, row.n!), mark: data.everyone[i.id], more: `Everyone together: ${show(i.id, data.everyone[i.id])}` }))} />
        <p className={css.key}><s />Everyone together<u />Range from chance alone</p></>}
      {sweep && <p className={css.small}>CleanSweep: {num(sweep.reports)} reports, {num(sweep.resolved)} resolved.</p>}
      {!only && row?.n != null && <button type="button" className={css.btn} onClick={() => onOnly(name)}>Show only {name}</button>}
    </div>
  );
}

/* ───────── Visits by day ───────── */
const LINES = [["visits", "Visits", "#1B7BB0"], ["shared", "Shared their answers", "#2F8F55"]] as const;
export function Days({ days }: { days: Data["days"] }) {
  const [at, setAt] = useState<number | null>(null), [off, setOff] = useState<string[]>([]), on = LINES.filter(([k]) => !off.includes(k)), last = Math.max(days.length - 1, 1);
  const raw = Math.max(...days.flatMap((d) => on.map(([k]) => d[k])), 1), unit = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map((k) => k * unit).find((s) => raw / s <= 4) ?? unit, gap = Math.max(1, step), top = Math.ceil(raw / gap) * gap, ticks = Array.from({ length: Math.round(top / gap) + 1 }, (_, i) => i * gap);
  const d = at == null ? null : days[at], x = (i: number) => (i / last) * 100, y = (v: number) => 100 - (v / top) * 100;
  return (
    <>
      <div className={css.legend}>{LINES.map(([k, label, c]) => <button key={k} type="button" aria-pressed={!off.includes(k)} onClick={() => setOff(off.includes(k) ? off.filter((o) => o !== k) : on.length > 1 ? [...off, k] : off)}><i style={{ background: c }} />{label}</button>)}</div>
      <div className={css.lines} tabIndex={0} role="img" aria-label="Line chart of visits and shared answers a day for 30 days. Use the left and right arrow keys to read each day, or open the table below."
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.min(last, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * last)))); }} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
        onKeyDown={(e) => { const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (by) { e.preventDefault(); setAt(Math.min(last, Math.max(0, (at ?? last) + by))); } }}>
        {ticks.map((t) => <span key={t} className={css.grid} style={{ top: `${y(t)}%` }}><em>{t}</em></span>)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{on.map(([k, , c]) => <path key={k} d={days.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v[k])}`).join("")} fill="none" stroke={c} strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}</svg>
        {d && at != null && <><span className={css.hair} style={{ left: `${x(at)}%` }} />{on.map(([k, , c]) => <span key={k} className={css.dot} style={{ left: `${x(at)}%`, top: `${y(d[k])}%`, background: c }} />)}
          <div className={css.readout} data-left={at > last / 2 || undefined} style={{ left: `${x(at)}%` }}><small>{day(d.day)}</small>{on.map(([k, label, c]) => <span key={k}><i style={{ background: c }} /><b>{num(d[k])}</b> {label.toLowerCase()}</span>)}</div></>}
      </div>
      <p className={css.ends}><span>{days[0] && day(days[0].day)}</span><span>{days.length > 0 && day(days[days.length - 1].day)}</span></p>
      <details className={css.more}><summary>Show as a table</summary><div className={css.scroll}><table><thead><tr><th scope="col">Day</th><th scope="col">Visits</th><th scope="col">Shared</th></tr></thead><tbody>{[...days].reverse().map((r) => <tr key={r.day}><th scope="row">{day(r.day)}</th><td>{r.visits}</td><td>{r.shared}</td></tr>)}</tbody></table></div></details>
    </>
  );
}
