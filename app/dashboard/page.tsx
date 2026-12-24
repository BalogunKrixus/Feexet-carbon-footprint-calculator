import nigeria from "@svg-maps/nigeria";
import { NIGERIAN_STATES } from "@/config/questions";
import { ACTIONS } from "@/content/actions";
import { requireStaff } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { INDICATORS, MIN_GROUP, byState, cleansweep, daily, funnel, hasDemo, margin, overall, promises, readFilter, sources, split, type Slice, type Split } from "@/lib/server/insights";
import { logout } from "./actions";
import css from "./dashboard.module.css";

const num = (n: number | null | undefined) => (n == null ? `under ${MIN_GROUP}` : Math.round(n).toLocaleString("en-NG"));
const tonnes = (kg: number | null) => (kg == null ? "–" : (kg / 1000).toFixed(1)), pct = (v: number | null) => (v == null ? "–" : `${Math.round(v * 100)}%`);
const WORDS: Record<string, string> = {
  "own-car": "Own car", "ride-hail": "Bolt, Uber, inDrive", "danfo-brt": "Danfo or BRT", keke: "Keke", okada: "Okada", walk: "Walking",
  "gas-lpg": "Cooking gas", kerosene: "Kerosene", charcoal: "Charcoal", firewood: "Firewood", electric: "Electric",
  collected: "Collected by truck", dumped: "Heap or gutter", burned: "Burned", sorted: "Sorted or composted",
  "almost-none": "0 to 2 hours", "a-few": "2 to 5 hours", "half-day": "6 to 10 hours", "most-day": "Over 10 hours",
  none: "None", "inverter-only": "Inverter, no panels", "panels-25": "Solar for fans and lights", "panels-50": "Solar for half the house", "panels-75": "Solar for almost everything",
  "small-petrol": "Small petrol", "mid-petrol": "Midsize petrol", "large-diesel": "Big diesel", city: "Big city", town: "Town", village: "Village", female: "Female", male: "Male", "not said": "Not said",
};
const MAP_NAME: Record<string, string> = { "Federal Capital Territory": "FCT (Abuja)", Nassarawa: "Nasarawa" };
const SPLITS: [Split, string][] = [["grid_hours", "Hours of light a day"], ["generator", "Generator"], ["solar", "Solar and inverters"], ["cook_main", "Main cooking fuel"], ["travel_mode", "How they get around"], ["waste", "Where rubbish goes"], ["area", "Where they live"], ["age_range", "Age"], ["gender", "Gender"]];

function Bars({ title, rows }: { title: string; rows: { label: string; value: number | null; text: string; hint?: string }[] }) {
  const max = Math.max(...rows.map((r) => r.value ?? 0), 0.0001);
  return (
    <section className={css.card}><h3>{title}</h3>
      {rows.length ? <ul className={css.bars}>{rows.map((r) => <li key={r.label} title={r.hint ?? `${r.label}: ${r.text}`}><span>{r.label}</span><i><b style={{ width: `${((r.value ?? 0) / max) * 100}%` }} /></i><strong>{r.text}</strong></li>)}</ul> : <p className={css.quiet}>Nothing yet.</p>}
    </section>
  );
}
/** Answers with a natural order keep it. Everything else runs from most to least common. */
const ORDER = ["almost-none", "a-few", "half-day", "most-day", "none", "inverter-only", "panels-25", "panels-50", "panels-75", "small-petrol", "mid-petrol", "large-diesel", "city", "town", "village", "18-24", "25-34", "35-44", "45-54", "55-64", "65+", "not said"];
const sliceRows = (rows: Slice[]) => (rows.every((r) => ORDER.includes(r.value)) ? [...rows].sort((a, b) => ORDER.indexOf(a.value) - ORDER.indexOf(b.value)) : rows).map((r) => ({ label: WORDS[r.value] ?? r.value, value: r.share, text: r.share == null ? `under ${MIN_GROUP}` : pct(r.share), hint: r.n == null ? undefined : `${num(r.n)} people, ${tonnes(r.kg)} tonnes each on average` }));

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff(), db = await getDb();
  if (!db) return null;
  const q = await searchParams, f = readFilter(q), admin = staff.role === "admin", metric = INDICATORS.find((i) => i.id === q.map) ?? INDICATORS[0];
  const [all, states, steps, days, from, kept, sweep, demo, ...splits] = await Promise.all([overall(db, f, admin), byState(db, f, admin), funnel(db, f.days), daily(db), sources(db), promises(db, f, admin), cleansweep(db), hasDemo(db), ...SPLITS.map(([c]) => split(db, c, f, admin))]);
  const byName = new Map(states.map((s) => [s.state, s])), sweepBy = new Map(sweep.map((s) => [s.state, s])), query = new URLSearchParams(Object.entries(f).filter(([, v]) => v).map(([k, v]) => [k, String(v)])).toString();
  const peak = Math.max(...days.map((d) => d.visits), 1), top = Math.max(...states.map((s) => s[metric.id] ?? 0), 0.01), opened = steps[0].n, saw = steps.find((s) => s.label === "Saw their result")?.n ?? 0;
  const answered = kept.reduce((a, r) => a + (r.answered ?? 0), 0), keptN = kept.reduce((a, r) => a + (r.kept ?? 0), 0), title = (id: string) => { const t = ACTIONS.find((a) => a.id === id)?.title; return typeof t === "string" ? t : id.replace(/-/g, " "); };
  const parts = ([["Food", all.food], ["Transport", all.transport], ["Power", all.power], ["Cooking", all.cooking], ["Shopping", all.goods], ["Waste", all.waste_kg]] as [string, number | null][]).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0));

  return (
    <main className={css.page}>
      <header className={css.top}><h1>GreenPrint dashboard</h1><form action={logout}><span>{staff.name}, {staff.role}</span><button>Sign out</button></form></header>
      {demo && <p className={css.warn}><b>Practice data.</b> These figures include made-up responses. Do not share them.</p>}

      <form className={css.filters}>
        <label>State<select name="state" defaultValue={f.state ?? ""}><option value="">All states</option>{NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>Area<select name="area" defaultValue={f.area ?? ""}><option value="">All areas</option><option value="city">Big city</option><option value="town">Town</option><option value="village">Village</option></select></label>
        <label>Period<select name="days" defaultValue={f.days ?? ""}><option value="">All time</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last year</option></select></label>
        <label>Map shows<select name="map" defaultValue={metric.id}>{INDICATORS.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}</select></label>
        <button>Show</button>
      </form>

      <div className={css.tiles}>
        <div><b>{num(all.n)}</b><span>people shared their answers</span></div>
        <div><b>{tonnes(all.kg)}</b><span>tonnes a year each on average, {tonnes(all.median)} for the middle person</span></div>
        <div><b>{opened ? pct(saw / opened) : "–"}</b><span>of {opened.toLocaleString("en-NG")} new visits saw a result</span></div>
        <div><b>{answered ? pct(keptN / answered) : "–"}</b><span>of promises kept, fully or partly, at the 30-day check-in ({answered} answered)</span></div>
      </div>
      <p className={css.note}><b>How to read this.</b> These are people who found the app and chose to share, so they are not a representative sample of Nigeria. Say “of the people who took part”, not “of Nigerians”. The ± is chance alone and does not cover who took part.</p>

      <h2>Points for decisions</h2>
      <div className={css.points}>{INDICATORS.map((i) => { const v = all[i.id]; return <div key={i.id}><small>{i.topic}</small><b>{pct(v)}{v != null && all.n ? <em> ± {Math.ceil(margin(v, all.n) * 100)}</em> : null}</b><span>{i.label}</span></div>; })}
        <div><small>Power</small><b>{all.gen_litres == null ? "–" : num(all.gen_litres)}</b><span>litres of generator fuel per home a year, counting homes with none</span></div></div>

      <h2>Across the states</h2>
      <div className={css.two}>
        <section className={css.card}><h3>{metric.label}</h3>
          <svg viewBox={nigeria.viewBox} className={css.map} role="img" aria-label={`Map of states: ${metric.label}. The same figures are in the table below.`}>
            {nigeria.locations.map((l) => { const name = MAP_NAME[l.name] ?? l.name, v = byName.get(name)?.[metric.id] ?? null; return <path key={l.id} d={l.path} style={{ fill: v == null ? "#E9EEF1" : `color-mix(in oklab, #14603A ${Math.round(12 + (v / top) * 88)}%, #E2F2E7)` }}><title>{`${name}: ${v == null ? "not enough people" : pct(v)}`}</title></path>; })}
          </svg>
          <p className={css.scale}><span>0%</span><i /><span>{pct(top)}</span><em />Not enough people</p>
        </section>
        <Bars title="Average footprint by part of the day, kg a year" rows={parts.map(([label, v]) => ({ label, value: v, text: v == null ? "–" : num(v) }))} />
      </div>
      <section className={css.card}><div className={css.scroll}><table>
        <caption>State figures. CleanSweep columns are all-time totals.</caption>
        <thead><tr><th>State</th><th>People</th><th>Tonnes</th>{INDICATORS.filter((i) => ["low_light", "generator_no_solar", "smoky_cooking", "waste_unsafe"].includes(i.id)).map((i) => <th key={i.id}>{i.label}</th>)}<th>CleanSweep reports</th><th>Resolved</th></tr></thead>
        <tbody>{[...new Set([...states.map((s) => s.state), ...sweep.map((s) => s.state)])].map((name) => { const s = byName.get(name), c = sweepBy.get(name); return <tr key={name}><th>{name}</th><td>{s ? num(s.n) : 0}</td><td>{tonnes(s?.kg ?? null)}</td><td>{pct(s?.low_light ?? null)}</td><td>{pct(s?.generator_no_solar ?? null)}</td><td>{pct(s?.smoky_cooking ?? null)}</td><td>{pct(s?.waste_unsafe ?? null)}</td><td>{c?.reports ?? "–"}</td><td>{c?.resolved ?? "–"}</td></tr>; })}</tbody>
      </table></div>
        {!sweep.length && <p className={css.quiet}>CleanSweep is not connected yet.</p>}
        <p className={css.links}><a href={`/dashboard/export?kind=states&${query}`}>Download state figures</a>{admin && <a href={`/dashboard/export?kind=responses&${query}`}>Download individual responses</a>}</p>
      </section>

      <h2>How people live</h2>
      <div className={css.three}>{SPLITS.map(([c, label], i) => <Bars key={c} title={label} rows={sliceRows(splits[i])} />)}</div>

      <h2>What people promise</h2>
      <section className={css.card}><div className={css.scroll}><table>
        <thead><tr><th>Promise</th><th>People</th><th>Tonnes a year if all kept</th><th>Answered check-in</th><th>Kept, fully or partly</th></tr></thead>
        <tbody>{kept.slice(0, 15).map((r) => <tr key={r.action_id}><th>{title(r.action_id)}</th><td>{num(r.n)}</td><td>{tonnes(r.kg)}</td><td>{r.answered ?? "–"}</td><td>{r.answered ? pct((r.kept ?? 0) / r.answered) : "–"}</td></tr>)}</tbody>
      </table></div>{!kept.length && <p className={css.quiet}>Nothing yet.</p>}</section>

      <h2>How the app is doing</h2>
      <div className={css.two}>
        <Bars title="How far new visits get" rows={steps.map((s) => ({ label: s.label, value: s.n, text: opened ? `${num(s.n)} (${pct(s.n / opened)})` : "0" }))} />
        <section className={css.card}><h3>Visits a day, last 30 days</h3>
          <div className={css.days} role="img" aria-label={`Visits a day for 30 days, highest ${peak}`}>{days.map((d) => <i key={d.day} title={`${d.day}: ${d.visits} visits, ${d.shared} shared`}><b style={{ height: `${(d.visits / peak) * 100}%` }} /></i>)}</div>
          <p className={css.scale}><span>{days[0]?.day}</span><span className={css.push}>{days.at(-1)?.day}</span></p>
          <h3>Where visits come from</h3><ul className={css.plain}>{from.map((s) => <li key={s.source}><span>{s.source}</span><strong>{num(s.n)}</strong></li>)}</ul>
        </section>
      </div>
    </main>
  );
}
