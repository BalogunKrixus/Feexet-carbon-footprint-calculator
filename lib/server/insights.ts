/** Every figure on the dashboard and in the exports. Small groups are hidden here, so no page can forget to. */
import { NIGERIAN_STATES } from "@/config/questions";
import { AREAS, MILESTONES } from "@/config/sharing";
import type { Db } from "./db";

export { margin } from "@/lib/stats";

/** Groups smaller than this could point to a person, so only admins see them. */
export const MIN_GROUP = 10;

/** Yes-or-no facts that matter for a decision. The SQL is fixed text and never holds anything a visitor typed. */
export const INDICATORS = [
  { id: "low_light", topic: "Power", label: "Get 5 hours of light a day or less", sql: "grid_hours in ('almost-none','a-few')" },
  { id: "generator_use", topic: "Power", label: "Run a generator", sql: "generator <> 'none'" },
  { id: "solar_panels", topic: "Power", label: "Have solar panels", sql: "solar like 'panels-%'" },
  { id: "generator_no_solar", topic: "Power", label: "Run a generator and have no panels", sql: "generator <> 'none' and solar not like 'panels-%'" },
  { id: "smoky_cooking", topic: "Cooking", label: "Cook mainly with firewood or charcoal", sql: "cook_main in ('firewood','charcoal')" },
  { id: "any_smoke", topic: "Cooking", label: "Use firewood or charcoal at all", sql: "solid_fuel" },
  { id: "clean_cooking", topic: "Cooking", label: "Cook only with gas or electricity", sql: "cook_main in ('gas-lpg','electric') and not solid_fuel and not cook_side @> '[\"kerosene\"]'::jsonb" },
  { id: "shared_transport", topic: "Transport", label: "Mostly travel by danfo or BRT", sql: "travel_mode = 'danfo-brt'" },
  { id: "own_car", topic: "Transport", label: "Mostly drive their own car", sql: "travel_mode = 'own-car'" },
  { id: "waste_collected", topic: "Waste", label: "Have rubbish collected by truck", sql: "waste = 'collected'" },
  { id: "waste_unsafe", topic: "Waste", label: "Dump or burn their rubbish", sql: "waste in ('dumped','burned')" },
] as const;
export type IndicatorId = (typeof INDICATORS)[number]["id"];

export interface Filter { state?: string; area?: string; days?: number }
type Param = string | string[] | undefined;
export function readFilter(q: Record<string, Param>): Filter {
  const one = (v: Param) => (Array.isArray(v) ? v[0] : v), state = one(q.state), area = one(q.area), days = Number(one(q.days));
  return { state: state && NIGERIAN_STATES.includes(state) ? state : undefined, area: AREAS.find((a) => a === area), days: [30, 90, 365].includes(days) ? days : undefined };
}
function where(f: Filter): { sql: string; params: unknown[] } {
  const parts: string[] = [], params: unknown[] = [];
  const add = (sql: string, v: unknown) => { params.push(v); parts.push(sql.replace("?", `$${params.length}`)); };
  if (f.state) add("r.state = ?", f.state);
  if (f.area) add("r.area = ?", f.area);
  if (f.days) add("r.created_at > now() - make_interval(days => ?::int)", f.days);
  return { sql: parts.length ? `where ${parts.join(" and ")}` : "", params };
}

const MEASURES = `count(*)::int n, avg(kg_total)::float8 kg, (percentile_cont(0.5) within group (order by kg_total))::float8 median,
  avg(kg_power)::float8 power, avg(kg_transport)::float8 transport, avg(kg_cooking)::float8 cooking, avg(kg_food)::float8 food, avg(kg_goods)::float8 goods, avg(kg_waste)::float8 waste_kg,
  avg(household_size)::float8 people, avg(generator_litres)::float8 gen_litres, ${INDICATORS.map((i) => `avg((${i.sql})::int)::float8 ${i.id}`).join(", ")}`;
type Numbers = "kg" | "median" | "power" | "transport" | "cooking" | "food" | "goods" | "waste_kg" | "people" | "gen_litres" | IndicatorId;
/** `n` is null when the group is too small to show, and so is everything else in it. */
export type Measures = { n: number | null } & Record<Numbers, number | null>;
export type StateRow = Measures & { state: string };

type Counted = { n: number | null };
const blank = <T extends Counted>(row: T): T => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, typeof v === "number" ? null : v])) as T;
const hide = <T extends Counted>(row: T, all: boolean): T => (all || (row.n ?? 0) >= MIN_GROUP ? row : blank(row));
/** For groups that add up to a total. One small hidden group could be worked out by taking the others from the total,
 * so the next smallest is hidden too until at least MIN_GROUP people are hidden together. */
function hideParts<T extends Counted>(rows: T[], all: boolean): T[] {
  if (all) return rows;
  const hidden = new Set<T>(); let people = 0;
  for (const r of [...rows].sort((a, b) => (a.n ?? 0) - (b.n ?? 0))) {
    if ((r.n ?? 0) >= MIN_GROUP && (!people || people >= MIN_GROUP)) break;
    hidden.add(r); people += r.n ?? 0;
  }
  return rows.map((r) => (hidden.has(r) ? blank(r) : r));
}
/** True when the chosen state is hidden in the list of states, so choosing it must not reveal it. */
async function closed(db: Db, f: Filter, all: boolean): Promise<boolean> {
  if (all || !f.state) return false;
  const w = where({ ...f, state: undefined }), rows = await db.query<{ state: string; n: number }>(`select state, count(*)::int n from responses r ${w.sql} group by state`, w.params);
  return hideParts(rows, false).find((r) => r.state === f.state)?.n == null;
}

/** `all` shows small groups too. Admins only. */
export async function overall(db: Db, f: Filter, all: boolean): Promise<Measures> {
  const w = where(f), [r] = await db.query<Measures>(`select ${MEASURES} from responses r ${w.sql}`, w.params);
  return (await closed(db, f, all)) ? blank(r) : hide(r, all);
}
export async function byState(db: Db, f: Filter, all: boolean): Promise<StateRow[]> {
  const w = where(f);
  const rows = hideParts(await db.query<StateRow>(`select state, ${MEASURES} from responses r ${w.sql} group by state order by count(*) desc, state`, w.params), all);
  return (await closed(db, f, all)) ? rows.map(blank) : rows;
}

const SPLITS = { travel_mode: 1, cook_main: 1, waste: 1, grid_hours: 1, solar: 1, generator: 1, area: 1, age_range: 1, gender: 1 } as const;
export type Split = keyof typeof SPLITS;
/** One answer: how common it is, and every measure for the people who gave it. */
export type Slice = Measures & { value: string; share: number | null };
export async function split(db: Db, col: Split, f: Filter, all: boolean): Promise<Slice[]> {
  if (!Object.hasOwn(SPLITS, col)) throw new Error("unknown column");
  const w = where(f);
  const rows = await db.query<Slice>(`select coalesce(${col}, 'not said') as value, (count(*)::float8 / sum(count(*)) over ())::float8 share, ${MEASURES} from responses r ${w.sql} group by 1 order by count(*) desc, 1`, w.params);
  return (await closed(db, f, all)) ? rows.map(blank) : hideParts(rows, all);
}

export interface PromiseRow { action_id: string; n: number | null; kg: number | null; answered: number | null; kept: number | null }
export async function promises(db: Db, f: Filter, all: boolean): Promise<PromiseRow[]> {
  const w = where(f), shut = await closed(db, f, all);
  return (await db.query<PromiseRow>(`select p.action_id, count(*)::int n, sum(p.kg_saved)::int kg, count(p.kept)::int answered, (count(*) filter (where p.kept in ('yes','partly')))::int kept
    from promises p join responses r on r.id = p.response_id ${w.sql} group by 1 order by 2 desc, 1`, w.params)).map((r) => (shut ? blank(r) : hide(r, all)));
}

/** Visits are not linked to a state, so only the time filter applies. */
export async function funnel(db: Db, days?: number): Promise<{ label: string; n: number }[]> {
  const rows = await db.query<{ furthest: number; n: number }>(`select furthest, count(*)::int n from visits where not returning_visit ${days ? "and started_at > now() - make_interval(days => $1::int)" : ""} group by 1`, days ? [days] : []);
  return MILESTONES.map(([, label], i) => ({ label, n: rows.filter((r) => r.furthest >= i).reduce((a, r) => a + r.n, 0) }));
}
/** Visits a day for the last 30 days, on Nigerian time. */
export const daily = (db: Db) => db.query<{ day: string; visits: number; shared: number }>(`
  with d as (select generate_series((now() at time zone 'Africa/Lagos')::date - 29, (now() at time zone 'Africa/Lagos')::date, interval '1 day')::date as day)
  select d.day::text as day, (select count(*) from visits v where (v.started_at at time zone 'Africa/Lagos')::date = d.day)::int visits,
    (select count(*) from responses r where (r.created_at at time zone 'Africa/Lagos')::date = d.day)::int shared from d order by d.day`);
export const sources = (db: Db) => db.query<{ source: string; n: number }>("select coalesce(source, 'direct or unknown') source, count(*)::int n from visits where not returning_visit group by 1 order by 2 desc limit 8");

export interface CleanSweepRow { state: string; reports: number; resolved: number; volunteers: number }
export const cleansweep = (db: Db) => db.query<CleanSweepRow>("select state, sum(reports)::int reports, sum(resolved)::int resolved, sum(volunteers)::int volunteers from cleansweep_stats group by state order by 2 desc, 1");
export const hasDemo = async (db: Db) => (await db.query("select 1 from responses where source = 'demo' limit 1")).length > 0;

/** Text that a spreadsheet would run as a formula gets a quote in front, so it is only ever read as text. */
const cell = (v: unknown) => { const s = v == null ? "" : v instanceof Date ? v.toISOString() : typeof v === "object" ? JSON.stringify(v) : typeof v === "string" ? (/^\+\d[\d ]*$/.test(v) ? v : v.replace(/^[=+\-@\t\r]/, "'$&")) : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const csv = (head: string[], rows: unknown[][]) => "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
export async function statesCsv(db: Db, f: Filter, all: boolean): Promise<string> {
  const total = await overall(db, f, all), rows = await byState(db, f, all), pct = (v: number | null) => (v == null ? "" : (v * 100).toFixed(1)), kg = (v: number | null) => (v == null ? "" : Math.round(v));
  const line = (name: string, r: Measures) => [name, r.n ?? "hidden", kg(r.kg), kg(r.median), kg(r.power), kg(r.transport), kg(r.cooking), kg(r.food), kg(r.goods), kg(r.waste_kg), r.people?.toFixed(1), kg(r.gen_litres), ...INDICATORS.map((i) => pct(r[i.id]))];
  return csv(["State", "People", "Average kg CO2e a year", "Median kg", "Power kg", "Transport kg", "Cooking kg", "Food kg", "Shopping kg", "Waste kg", "People per home", "Generator litres per home a year", ...INDICATORS.map((i) => `% ${i.label}`)], [line("All", total), ...rows.map((r) => line(r.state, r))]);
}
/** Who took part. Never with their answers, so the list can be shown without exposing how anyone lives. Admins only. */
export interface Person { ref: string; name: string | null; state: string; shared: string; contactable: boolean }
const PERSON = "upper(left(r.id::text, 8)) as ref, r.first_name as name, r.state, to_char(r.created_at at time zone 'Africa/Lagos', 'YYYY-MM-DD') as shared, r.contact is not null as contactable";
export const PAGE = 50;
export async function people(db: Db, f: Filter, find: string, page: number): Promise<{ rows: Person[]; total: number }> {
  const w = where(f), n = w.params.length, like = `%${find.replace(/[\\%_]/g, "\\$&")}%`, sql = `${w.sql ? `${w.sql} and` : "where"} ($${n + 1}::text = '%%' or r.first_name ilike $${n + 1}::text)`;
  const [{ total }] = await db.query<{ total: number }>(`select count(*)::int total from responses r ${sql}`, [...w.params, like]);
  return { total, rows: await db.query<Person>(`select ${PERSON} from responses r ${sql} order by r.created_at desc, r.id limit ${PAGE} offset $${n + 2}::int`, [...w.params, like, page * PAGE]) };
}
export async function peopleCsv(db: Db, f: Filter): Promise<string> {
  const w = where(f), rows = await db.query<Person>(`select ${PERSON} from responses r ${w.sql} order by r.created_at, r.id`, w.params);
  return csv(["Reference", "First name", "State", "Date shared", "Can be contacted"], rows.map((r) => [r.ref, r.name ?? "", r.state, r.shared, r.contactable ? "Yes" : "No"]));
}
/** Only people who left a phone number or email so they could be asked whether they took part. Admins only. */
export async function contactsCsv(db: Db, f: Filter): Promise<string> {
  const w = where(f), rows = await db.query<Person & { contact: string }>(`select ${PERSON}, r.contact from responses r ${w.sql ? `${w.sql} and` : "where"} r.contact is not null order by r.created_at, r.id`, w.params);
  return csv(["Reference", "First name", "State", "Phone or email"], rows.map((r) => [r.ref, r.name ?? "", r.state, r.contact]));
}
export async function promisesCsv(db: Db, f: Filter, all: boolean, title: (id: string) => string): Promise<string> {
  return csv(["Promise", "People", "Kg CO2e a year if all kept", "Answered check-in", "Kept, fully or partly"], (await promises(db, f, all)).map((r) => [title(r.action_id), r.n ?? "hidden", r.kg, r.answered, r.kept]));
}

/** One row per person, with no name, no key, no reference and only the month. Admins only. */
export async function responsesCsv(db: Db, f: Filter): Promise<string> {
  const w = where(f), cols = "factors_version,source,state,area,age_range,gender,household_size,home_type,cook_main,cook_side,cook_refill,cook_size,travel_mode,car_fuel,car_share,daily_distance,interstate,flights,flight_to,meat,food_origin,eating_out,clothes,devices,grid_hours,cooling,generator,generator_fuel,solar,waste,kg_total,kg_power,kg_transport,kg_cooking,kg_food,kg_goods,kg_waste,generator_litres,car_litres".split(",");
  const rows = await db.query(`select to_char(created_at, 'YYYY-MM') as month, ${cols.join(",")} from responses r ${w.sql} order by random()`, w.params);
  return csv(["month", ...cols], rows.map((r) => ["month", ...cols].map((c) => r[c])));
}
