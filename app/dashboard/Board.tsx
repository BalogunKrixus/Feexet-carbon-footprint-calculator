"use client";

/* eslint-disable @next/next/no-img-element */
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { NIGERIAN_STATES } from "@/config/questions";
import { Img, Stage } from "@/components/guide/Stage";
import type { Act, Place } from "@/components/guide/cast";
import type { CleanSweepRow, IndicatorId, Split, StateRow } from "@/lib/server/insights";
import { margin } from "@/lib/stats";
import { logout } from "./actions";
import { People } from "./People";
import { Bars, Card, Days, Pick, StateMap, Tips } from "./charts";
import { HIDDEN, LOOK, SPLIT_LABEL, TOPICS, TOPIC_SPLITS, VIEWS, inOrder, isShare, lower, nameOf, num, pct, people, show, tonnes, topicOf, word, type Data, type Metric, type View } from "./view";
import css from "./dashboard.module.css";

/** One thing worth saying out loud, with the picture that goes with it. */
interface Finding { big: string; text: string; note?: string; /** About visits to the app, not people’s answers. */ visits?: true; /** From CleanSweep’s reports, not from this app. */ sweep?: true; place: Place; act: Act }
const PROBLEMS: IndicatorId[] = ["low_light", "generator_no_solar", "smoky_cooking", "waste_unsafe"];
const AREA_WORD: Record<string, string> = { city: "in big cities", town: "in towns", village: "in villages" };

function whoIn(d: Data) {
  const { state, area, days } = d.filter;
  return `${people(d.all.n)}${state ? ` in ${state}` : ""}${area ? ` ${AREA_WORD[area]}` : ""} who took part${days ? ` in the last ${days === 365 ? "year" : `${days} days`}` : ""}`;
}
const factOf = (d: Data, id: IndicatorId): Finding | null => {
  const v = d.all[id], n = d.all.n, i = d.indicators.find((x) => x.id === id)!;
  if (v == null || !n) return null;
  return { big: pct(v), text: `of the ${whoIn(d)} ${lower(i.label)}.`, note: `± ${Math.ceil(margin(v, n) * 100)} points from chance alone`, place: LOOK[i.topic].place, act: LOOK[i.topic].act };
};
const PARTS = [["Food", "food", "basket"], ["Transport", "transport", "danfo"], ["Power", "power", "bulb"], ["Cooking", "cooking", "gas"], ["Shopping", "goods", "shopbag"], ["Waste", "waste_kg", "binbag"]] as const;
const partsOf = (d: Data) => PARTS.map(([label, key, art]) => ({ label, art, v: d.all[key] })).sort((a, b) => (b.v ?? 0) - (a.v ?? 0));

function Hero({ finds, demo }: { finds: Finding[]; demo: boolean }) {
  const [i, setI] = useState(0), [said, setSaid] = useState(""), f = finds[i % Math.max(finds.length, 1)];
  const now: Finding = f ?? { big: "Not enough people yet", text: "Try a wider choice of state, area or period.", place: "market", act: { pose: "think" } };
  const copy = async () => {
    const line = `${demo ? "PRACTICE DATA, NOT REAL. " : ""}${now.big} ${now.text} ${now.note ? `(${now.note}.) ` : ""}${now.visits || now.sweep ? "" : "People chose to take part, so this is not a sample of all Nigerians. "}Source: ${now.sweep ? "CleanSweep" : "GreenPrint"} by Feexet, ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`;
    try { await navigator.clipboard.writeText(line); setSaid("Copied"); } catch { setSaid("Copying is blocked here"); }
    setTimeout(() => setSaid(""), 2200);
  };
  return (
    <section className={css.hero} data-place={now.place}>
      <Stage place={now.place} act={now.act} results label="Patsy, the GreenPrint guide" />
      <div className={css.bubble}>
        <p aria-live="polite"><b data-long={now.big.length > 8 || undefined}>{now.big}</b><span>{now.text}</span></p>
        {now.note && <small>{now.note}</small>}
        {f && <div className={css.heroDo}><button type="button" className={css.btn} onClick={copy}><span aria-live="polite">{said || "Copy with source"}</span></button>
          {finds.length > 1 && <button type="button" className={css.soft} onClick={() => setI((i + 1) % finds.length)}>Next finding <span>{(i % finds.length) + 1} of {finds.length}</span></button>}</div>}
      </div>
    </section>
  );
}

/** Any fact, split by any group. */
function Compare({ data, metrics, first }: { data: Data; metrics: readonly (readonly [Metric, string])[]; first: Metric }) {
  const [chosen, setMetric] = useState<Metric>(first), [by, setBy] = useState<Split>("area"), metric = metrics.some(([m]) => m === chosen) ? chosen : first;
  const rows = inOrder(data.splits[by]);
  return (
    <Card title="Compare groups" sub="Choose a fact, then choose who to split it by." topic={topicOf(metric, data.indicators)}>
      <div className={css.picks}><Pick label="Fact" value={metric} options={metrics} onChange={setMetric} /><Pick label="Split by" value={by} options={(Object.keys(SPLIT_LABEL) as Split[]).map((s) => [s, SPLIT_LABEL[s]] as const)} onChange={setBy} /></div>
      <Bars whole={isShare(metric)} rows={rows.map((r) => ({ id: r.value, label: word(r.value), value: r[metric], text: show(metric, r[metric]), more: people(r.n), give: isShare(metric) && r.n && r[metric] != null ? margin(r[metric]!, r.n) : undefined, mark: data.all[metric] }))} />
      <p className={css.key}><s />All of them together, {show(metric, data.all[metric])}{isShare(metric) && <><u />Range from chance alone</>}</p>
    </Card>
  );
}

const Answers = ({ data, col }: { data: Data; col: Split }) => <Card title={SPLIT_LABEL[col]} topic={topicFor(col)}><Bars whole rows={inOrder(data.splits[col]).map((r) => ({ id: r.value, label: word(r.value), value: r.share, text: pct(r.share), more: r.n == null ? undefined : `${people(r.n)}, ${tonnes(r.kg)} tonnes each on average` }))} /></Card>;
const topicFor = (col: Split) => TOPICS.find((t) => TOPIC_SPLITS[t].includes(col)) ?? "Footprint";

type SortKey = "state" | "n" | Metric | "reports" | "resolved";
function StatesTable({ data, query, onOpen }: { data: Data; query: string; onOpen: (s: string) => void }) {
  const [find, setFind] = useState(""), [set, setSet] = useState<"key" | (typeof TOPICS)[number]>("key"), [sort, setSort] = useState<{ key: SortKey; up: boolean }>({ key: "n", up: false });
  const cols = set === "key" ? data.indicators.filter((i) => PROBLEMS.includes(i.id)) : data.indicators.filter((i) => i.topic === set), linked = data.sweep.length > 0;
  const rows = useMemo(() => {
    const s = new Map(data.states.map((r) => [r.state, r])), c = new Map(data.sweep.map((r) => [r.state, r]));
    const val = (r: { name: string; s?: StateRow; c?: CleanSweepRow }) => (sort.key === "reports" || sort.key === "resolved" ? r.c?.[sort.key] : sort.key === "state" ? null : r.s?.[sort.key]) ?? null;
    return [...new Set([...s.keys(), ...c.keys()])].map((name) => ({ name, s: s.get(name), c: c.get(name) })).filter((r) => r.name.toLowerCase().includes(find.trim().toLowerCase())).sort((a, b) => {
      const by = sort.up ? 1 : -1, x = val(a), y = val(b);
      if (sort.key === "state") return a.name.localeCompare(b.name) * by;
      return x == null || y == null ? Number(x == null) - Number(y == null) || a.name.localeCompare(b.name) : (x - y) * by; // Hidden figures stay at the bottom.
    });
  }, [data.states, data.sweep, find, sort]);
  const head = (key: SortKey, label: string) => <th key={key} scope="col" aria-sort={sort.key === key ? (sort.up ? "ascending" : "descending") : undefined}><button type="button" onClick={() => setSort({ key, up: sort.key === key ? !sort.up : key === "state" })}>{label}<i>{sort.key === key ? (sort.up ? "↑" : "↓") : ""}</i></button></th>;
  return (
    <Card wide title="Every state" sub="Press a heading to sort. Press a state to see only that state.">
      <div className={css.tools}>
        <label className={css.pick}><span>Find a state</span><input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Lagos" /></label>
        <Pick label="Facts" value={set} options={[["key", "Main problems"], ...TOPICS.map((t) => [t, t] as const)]} onChange={setSet} />
        <span className={css.downloads}><a className={css.soft} href={`/dashboard/export?kind=states&${query}`}>Download states</a></span>
      </div>
      <div className={css.scroll}><table>
        <thead><tr>{head("state", "State")}{head("n", "People")}{head("kg", "Tonnes each")}{cols.map((c) => head(c.id, c.label))}{linked && <>{head("reports", "CleanSweep reports")}{head("resolved", "Resolved")}</>}</tr></thead>
        <tbody>{rows.map(({ name, s, c }) => <tr key={name}><th scope="row"><button type="button" onClick={() => onOpen(name)}>{name}</button></th><td>{s ? (s.n == null ? <small>{HIDDEN}</small> : num(s.n)) : 0}</td><td>{tonnes(s?.kg)}</td>
          {cols.map((i) => { const v = s?.[i.id]; return <td key={i.id}>{v == null ? "–" : <span className={css.heat} style={{ background: `color-mix(in oklab, ${LOOK[i.topic].hue} ${Math.round(v * 45)}%, #fff)` }}>{pct(v)}</span>}</td>; })}
          {linked && <><td>{c ? num(c.reports) : "–"}</td><td>{c ? num(c.resolved) : "–"}</td></>}</tr>)}</tbody>
      </table>{!rows.length && <p className={css.quiet}>{find ? "No state matches that." : "Nothing yet."}</p>}</div>
    </Card>
  );
}

function Sweep({ data, title = "CleanSweep, beside the answers" }: { data: Data; title?: string }) {
  const [by, setBy] = useState<"reports" | "resolved" | "volunteers">("reports"), rows = [...data.sweep].sort((a, b) => b[by] - a[by]).slice(0, 10);
  return (
    <Card wide title={title} sub={rows.length ? "All-time totals of dirty places people reported." : undefined} topic="Waste" side={rows.length ? <Pick label="Show" value={by} options={[["reports", "Reports"], ["resolved", "Resolved"], ["volunteers", "Volunteers"]]} onChange={setBy} /> : undefined}>
      {rows.length ? <Bars rows={rows.map((r) => ({ id: r.state, label: r.state === "Unknown" ? "State not known" : r.state, value: r[by], text: num(r[by]), more: `${pct(r.reports ? r.resolved / r.reports : null)} resolved` }))} />
        : <div className={css.empty}><Img n="bins" /><p><b>Not connected yet</b>Once CleanSweep is live with its new totals address, its reports, clean-ups and volunteers will show here by state.</p></div>}
    </Card>
  );
}

function Promises({ data }: { data: Data }) {
  const [by, setBy] = useState<"n" | "kg" | "kept">("n"), [more, setMore] = useState(false);
  const val = (p: Data["promises"][number]) => (by === "kept" ? (p.answered ? (p.kept ?? 0) / p.answered : null) : p[by]), rows = data.promises.filter((p) => val(p) != null).sort((a, b) => val(b)! - val(a)!);
  return (
    <Card wide title="What people promise" sub="Each person picks their own promises, then says how it went after 30 days." side={<Pick label="Rank by" value={by} options={[["n", "People"], ["kg", "Tonnes a year if all kept"], ["kept", "Share kept"]]} onChange={setBy} />}>
      <Bars whole={by === "kept"} rows={rows.slice(0, more ? undefined : 12).map((p) => ({ id: p.action_id, label: p.title, value: val(p), text: by === "n" ? num(p.n) : by === "kg" ? `${tonnes(p.kg)} t` : pct(val(p)), more: `${people(p.n)}, ${tonnes(p.kg)} tonnes a year if all kept. ${p.answered ? `${num(p.kept)} of ${num(p.answered)} who answered kept it, fully or partly` : "No check-ins yet"}` }))} />
      {rows.length > 12 && <button type="button" className={css.soft} onClick={() => setMore(!more)}>{more ? "Show fewer" : `Show all ${rows.length}`}</button>}
    </Card>
  );
}

const Facts = ({ items }: { items: { big: string; text: string }[] }) => <section className={css.factRow} aria-label="Main figures">{items.map((i) => <div key={i.text}><b>{i.big}</b><span>{i.text}</span></div>)}</section>;

export function Board({ data }: { data: Data }) {
  const router = useRouter(), params = useSearchParams(), [busy, start] = useTransition(), [metric, setMetric] = useState<Metric>("generator_no_solar");
  const views = VIEWS.filter((v) => v.id !== "people" || data.staff.role === "admin"), view: View = views.find((v) => v.id === params.get("view"))?.id ?? "overview", here = VIEWS.find((v) => v.id === view)!, f = data.filter, topic = TOPICS.find((t) => t.toLowerCase() === view);
  const link = (patch: Record<string, string>) => { const p = new URLSearchParams(params.toString()); for (const [k, v] of Object.entries(patch)) if (v) p.set(k, v); else p.delete(k); return `/dashboard${p.size ? `?${p}` : ""}`; };
  const open = (v: View) => { window.history.pushState(null, "", link({ view: v === "overview" ? "" : v })); window.scrollTo(0, 0); };
  const filter = (patch: Record<string, string>) => start(() => router.push(link(patch), { scroll: false }));
  const query = new URLSearchParams(Object.entries(f).filter(([, v]) => v).map(([k, v]) => [k, String(v)])).toString();

  const everyMetric: [Metric, string][] = [["kg", nameOf("kg", data.indicators)], ...data.indicators.map((i) => [i.id, i.label] as [Metric, string])];
  const own = topic ? data.indicators.filter((i) => i.topic === topic).map((i) => [i.id, i.label] as [Metric, string]) : everyMetric, shown = own.some(([m]) => m === metric) ? metric : own[0][0];
  const map = <StateMap data={data} metric={shown} options={own} onMetric={setMetric} onOnly={(s) => filter({ state: s })} />;
  const parts = partsOf(data), opened = data.steps[0]?.n ?? 0, answered = data.promises.reduce((a, p) => a + (p.answered ?? 0), 0), keptN = data.promises.reduce((a, p) => a + (p.kept ?? 0), 0), made = data.promises.reduce((a, p) => a + (p.n ?? 0), 0), madeKg = data.promises.reduce((a, p) => a + (p.kg ?? 0), 0);

  const sweepOf = (k: "reports" | "resolved" | "volunteers") => data.sweep.reduce((a, r) => a + r[k], 0), reports = sweepOf("reports"), resolved = sweepOf("resolved"), helpers = sweepOf("volunteers"), places = data.sweep.filter((r) => r.state !== "Unknown").length;

  const finds = ((): (Finding | null)[] => {
    if (topic) return data.indicators.filter((i) => i.topic === topic).map((i) => factOf(data, i.id)).concat(topic === "Power" && data.all.gen_litres != null ? { big: `${num(data.all.gen_litres)} litres`, text: `of generator fuel a year for the average home, counting homes with none, from the ${whoIn(data)}.`, place: "power", act: { pose: "noise" } } : null);
    if (view === "promises") return [made ? { big: num(made), text: `promises made. If every one is kept, that is ${tonnes(madeKg)} tonnes less a year.`, place: "market", act: { pose: "plant" } } : null, answered ? { big: pct(keptN / answered), text: `of the ${num(answered)} promises people reported back on were kept, fully or partly.`, place: "market", act: { pose: "proud" } } : null];
    if (view === "cleansweep") return [reports ? { big: `${num(resolved)} of ${num(reports)}`, text: `accepted ${reports === 1 ? "report" : "reports"} of dirty places ${resolved === 1 ? "has" : "have"} been resolved.`, sweep: true, place: "home", act: { pose: "bins" } } : null];
    if (view === "app") return [opened ? { big: pct(data.saw / opened), text: `of ${num(opened)} new visits went all the way to a result.`, visits: true, place: "road", act: { pose: "selfie" } } : null];
    return [...PROBLEMS.map((id) => ({ v: data.all[id] ?? 0, x: factOf(data, id) })).sort((a, b) => b.v - a.v).map((r) => r.x), data.all.kg ? { big: `${tonnes(data.all.kg)} tonnes`, text: `a year each, on average, for the ${whoIn(data)}. ${parts[0].label} is the biggest part, at ${pct((parts[0].v ?? 0) / data.all.kg)}.`, place: LOOK.Footprint.place, act: LOOK.Footprint.act } : null];
  })().filter((x): x is Finding => !!x);

  const body: Record<string, () => ReactNode> = {
    overview: () => <>
      <Facts items={[
        { big: data.all.n == null ? "Under 10" : num(data.all.n), text: "people shared their answers" }, { big: tonnes(data.all.kg), text: `tonnes a year each on average, ${tonnes(data.all.median)} for the middle person` },
        { big: opened ? pct(data.saw / opened) : "–", text: `of ${num(opened)} new visits saw a result` }, { big: answered ? pct(keptN / answered) : "–", text: `of promises kept, fully or partly, from ${num(answered)} answers` }]} />
      {map}
      <Card title="Where the footprint comes from" sub="Average kilograms a year for each person."><Bars rows={parts.map((p) => ({ id: p.label, label: p.label, art: p.art, value: p.v, text: num(p.v), more: data.all.kg && p.v != null ? `${pct(p.v / data.all.kg)} of the average footprint` : undefined }))} /></Card>
      <Compare data={data} metrics={everyMetric} first="low_light" />
      <div className={css.stack}><Answers data={data} col="area" /><Answers data={data} col="gender" /></div><Answers data={data} col="age_range" />
    </>,
    states: () => <StatesTable data={data} query={query} onOpen={(s) => { filter({ state: s, view: "" }); window.scrollTo(0, 0); }} />,
    promises: () => <Promises data={data} />,
    cleansweep: () => <>
      {reports > 0 && <Facts items={[{ big: num(reports), text: "reports accepted by CleanSweep" }, { big: num(resolved), text: "resolved" }, { big: num(helpers), text: "volunteer sign-ups" }, { big: num(places), text: `${places === 1 ? "state" : "states"} with a report` }]} />}
      <Sweep data={data} title="Reports by state" />
    </>,
    people: () => <People key={query} query={query} />,
    app: () => <>
      <Card title="How far new visits get" sub="Visits are not tied to a state or area, so only the period applies." topic="Transport"><Bars whole rows={data.steps.map((s) => ({ id: s.label, label: s.label, value: opened ? s.n / opened : 0, text: opened ? pct(s.n / opened) : "0", more: `${num(s.n)} visits` }))} /></Card>
      <Card title="Where visits come from" sub="All time." topic="Transport"><Bars rows={data.sources.map((s) => ({ id: s.source, label: s.source === "direct or unknown" ? "Direct or unknown" : s.source.replace(/^./, (c) => c.toUpperCase()), value: s.n, text: num(s.n) }))} /></Card>
      <Card wide title="Visits a day" sub="The last 30 days, on Nigerian time."><Days days={data.days} /></Card>
    </>,
  };
  const topicBody = () => <>
    <section className={css.chips} aria-label="Choose what the map shows">{own.map(([m, label]) => <button key={m} type="button" aria-pressed={m === shown} onClick={() => setMetric(m)} style={{ "--hue": LOOK[topic!].hue, "--tint": LOOK[topic!].tint } as React.CSSProperties}><b>{show(m, data.all[m])}</b><span>{label}</span></button>)}</section>
    {map}
    <Compare key={topic} data={data} metrics={own} first={own[0][0]} />
    {TOPIC_SPLITS[topic!].map((c) => <Answers key={c} data={data} col={c} />)}
    {topic === "Waste" && <Sweep data={data} />}
  </>;

  return (
    <Tips>
      <div className={css.shell}>
        <aside className={css.side}>
          <a href="/dashboard" className={css.logo}><img src="/logo-white.svg" alt="GreenPrint dashboard" /></a>
          <nav aria-label="Dashboard">{views.map((v) => <button key={v.id} type="button" aria-current={v.id === view ? "page" : undefined} onClick={() => open(v.id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={v.icon} /></svg>{v.label}</button>)}</nav>
          <form action={logout}><p><b>{data.staff.name}</b><span>{data.staff.role}</span></p><button>Sign out</button></form>
        </aside>
        <main className={css.main} aria-busy={busy}>
          <header className={css.bar}>
            <h1>{here.label}{data.demo && <em title="These figures include made-up responses">Practice data, do not share</em>}</h1>
            {view !== "cleansweep" && <div className={css.filters}>
              <Pick label="Period" value={String(f.days ?? "")} options={[["", "All time"], ["30", "Last 30 days"], ["90", "Last 90 days"], ["365", "Last year"]]} onChange={(days) => filter({ days })} />
              {view !== "app" && <><Pick label="State" value={f.state ?? ""} options={[["", "All states"], ...NIGERIAN_STATES.map((s) => [s, s] as const)]} onChange={(state) => filter({ state })} />
                <Pick label="Area" value={f.area ?? ""} options={[["", "All areas"], ["city", "Big city"], ["town", "Town"], ["village", "Village"]]} onChange={(area) => filter({ area })} /></>}
              {(f.state || f.area || f.days) && <button type="button" className={css.text} onClick={() => filter({ state: "", area: "", days: "" })}>Clear</button>}
            </div>}
            {busy && <i className={css.loading} />}
          </header>
          <div className={css.body} data-busy={busy || undefined}>
            {view !== "states" && view !== "people" && !(view === "cleansweep" && !reports) && <Hero key={view} finds={finds} demo={data.demo} />}
            {(topic ? topicBody : body[view])()}
            <p className={css.note}><b>Saying it right.</b> {view === "cleansweep" ? "These are all-time totals from Feexet’s CleanSweep app, updated once a day. They show what people reported there, not every dirty place in Nigeria." : <>These people found the app and chose to share, so they are not a sample of all Nigerians. Say “of the people who took part”. The range from chance alone does not cover who chose to take part.</>}</p>
          </div>
        </main>
      </div>
    </Tips>
  );
}
