import { Suspense } from "react";
import { ACTIONS } from "@/content/actions";
import { requireStaff } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { INDICATORS, byState, cleansweep, daily, funnel, hasDemo, overall, promises, readFilter, sources, split, type Slice, type Split } from "@/lib/server/insights";
import { Board } from "./Board";
import { SPLIT_LABEL } from "./view";

const title = (id: string) => { const t = ACTIONS.find((a) => a.id === id)?.title; return typeof t === "string" ? t : id.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()); };

/** Everything is fetched and small groups are removed here. The browser only ever receives totals. */
export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff(), db = await getDb();
  if (!db) return null;
  const f = readFilter(await searchParams), admin = staff.role === "admin", anywhere = { ...f, state: undefined }, cols = Object.keys(SPLIT_LABEL) as Split[];
  const [all, everyone, states, steps, days, from, kept, sweep, demo, ...splits] = await Promise.all([overall(db, f, admin), overall(db, anywhere, admin), byState(db, anywhere, admin), funnel(db, f.days), daily(db), sources(db), promises(db, f, admin), cleansweep(db), hasDemo(db), ...cols.map((c) => split(db, c, f, admin))]);
  return (
    <Suspense>
      <Board data={{
        staff: { name: staff.name, role: staff.role }, demo, filter: f, indicators: INDICATORS.map(({ id, topic, label }) => ({ id, topic, label })), all, everyone, states, steps, saw: steps.find((s) => s.label === "Saw their result")?.n ?? 0, days, sources: from, sweep,
        splits: Object.fromEntries(cols.map((c, i) => [c, splits[i]])) as Record<Split, Slice[]>, promises: kept.map((p) => ({ ...p, title: title(p.action_id) })),
      }} />
    </Suspense>
  );
}
