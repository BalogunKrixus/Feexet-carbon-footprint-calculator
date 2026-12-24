/** Words, colours and small helpers the dashboard screens share. Safe for the browser: no queries in here. */
import type { Act, Place, Sprite } from "@/components/guide/cast";
import type { CleanSweepRow, IndicatorId, Measures, PromiseRow, Slice, Split, StateRow } from "@/lib/server/insights";

export type Topic = "Power" | "Cooking" | "Transport" | "Waste" | "Footprint";
export interface Indicator { id: IndicatorId; topic: Topic; label: string }
export interface Data {
  staff: { name: string; role: string };
  demo: boolean;
  filter: { state?: string; area?: string; days?: number };
  indicators: Indicator[];
  /** People who match every filter, and the same people without the state filter, to compare against. */
  all: Measures; everyone: Measures;
  states: StateRow[];
  splits: Record<Split, Slice[]>;
  steps: { label: string; n: number }[]; saw: number;
  days: { day: string; visits: number; shared: number }[];
  sources: { source: string; n: number }[];
  promises: (PromiseRow & { title: string })[];
  sweep: CleanSweepRow[];
}

export interface Look { hue: string; deep: string; tint: string; place: Place; act: Act; art: Sprite }
/** Each subject keeps one colour everywhere: the one its place has in the calculator, darkened enough to read on white. */
export const LOOK: Record<Topic, Look> = {
  Power: { hue: "#B36B00", deep: "#6B3F00", tint: "#FFF0C9", place: "power", act: { pose: "lantern" }, art: "bulb" },
  Cooking: { hue: "#D4532F", deep: "#7E2611", tint: "#FFE3DB", place: "kitchen", act: { pose: "stir" }, art: "gas" },
  Transport: { hue: "#1B7BB0", deep: "#0C4161", tint: "#DCEFFA", place: "road", act: { pose: "danfo", fx: "drive" }, art: "danfo" },
  Waste: { hue: "#7655C4", deep: "#3F2A7C", tint: "#EAE3FB", place: "home", act: { pose: "bins" }, art: "binbag" },
  Footprint: { hue: "#2F8F55", deep: "#14603A", tint: "#E2F2E7", place: "result", act: { pose: "present" }, art: "globe" },
};
export const TOPICS = ["Power", "Cooking", "Transport", "Waste"] as const;

export const VIEWS = [
  { id: "overview", label: "Overview", art: "globe" }, { id: "power", label: "Power", art: "bulb" }, { id: "cooking", label: "Cooking", art: "gas" },
  { id: "transport", label: "Transport", art: "danfo" }, { id: "waste", label: "Waste", art: "binbag" }, { id: "states", label: "States", art: "traveller" },
  { id: "promises", label: "Promises", art: "plant" }, { id: "app", label: "App use", art: "phone" }, { id: "people", label: "People and files", art: "notes" },
] as const satisfies readonly { id: string; label: string; art: Sprite }[];
export type View = (typeof VIEWS)[number]["id"];

export const SPLIT_LABEL: Record<Split, string> = { area: "Where they live", age_range: "Age", gender: "Gender", grid_hours: "Hours of light a day", generator: "Generator", solar: "Solar and inverters", cook_main: "Main cooking fuel", travel_mode: "How they get around", waste: "Where rubbish goes" };
export const TOPIC_SPLITS: Record<(typeof TOPICS)[number], Split[]> = { Power: ["grid_hours", "generator", "solar"], Cooking: ["cook_main"], Transport: ["travel_mode"], Waste: ["waste"] };

const WORDS: Record<string, string> = {
  "own-car": "Own car", "ride-hail": "Bolt, Uber, inDrive", "danfo-brt": "Danfo or BRT", keke: "Keke", okada: "Okada", walk: "Walking",
  "gas-lpg": "Cooking gas", kerosene: "Kerosene", charcoal: "Charcoal", firewood: "Firewood", electric: "Electric",
  collected: "Collected by truck", dumped: "Heap or gutter", burned: "Burned", sorted: "Sorted or composted",
  "almost-none": "0 to 2 hours", "a-few": "2 to 5 hours", "half-day": "6 to 10 hours", "most-day": "Over 10 hours",
  none: "None", "inverter-only": "Inverter, no panels", "panels-25": "Solar for fans and lights", "panels-50": "Solar for half the house", "panels-75": "Solar for almost everything",
  "small-petrol": "Small petrol", "mid-petrol": "Midsize petrol", "large-diesel": "Big diesel", city: "Big city", town: "Town", village: "Village", female: "Female", male: "Male", "not said": "Not said",
};
export const word = (v: string) => WORDS[v] ?? v;
/** Answers with a natural order keep it. Everything else runs from most to least common. */
const ORDER = ["almost-none", "a-few", "half-day", "most-day", "none", "inverter-only", "panels-25", "panels-50", "panels-75", "small-petrol", "mid-petrol", "large-diesel", "city", "town", "village", "18-24", "25-34", "35-44", "45-54", "55-64", "65+", "not said"];
export const inOrder = (rows: Slice[]) => (rows.every((r) => ORDER.includes(r.value)) ? [...rows].sort((a, b) => ORDER.indexOf(a.value) - ORDER.indexOf(b.value)) : rows);

export const HIDDEN = "Too few to show";
export const num = (n: number | null | undefined) => (n == null ? "–" : Math.round(n).toLocaleString("en-NG"));
export const people = (n: number | null | undefined) => (n == null ? HIDDEN : `${num(n)} ${n === 1 ? "person" : "people"}`);
export const tonnes = (kg: number | null | undefined) => (kg == null ? "–" : (kg / 1000).toFixed(1));
export const pct = (v: number | null | undefined) => (v == null ? "–" : `${Math.round(v * 100)}%`);
export const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
export const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** What a chart can show: a yes-or-no fact, or the average footprint. */
export type Metric = IndicatorId | "kg";
export const isShare = (m: Metric) => m !== "kg";
export const show = (m: Metric, v: number | null | undefined) => (v == null ? "–" : isShare(m) ? pct(v) : `${tonnes(v)} t`);
export const nameOf = (m: Metric, list: Indicator[]) => (m === "kg" ? "Average footprint, tonnes a year" : list.find((i) => i.id === m)!.label);
export const topicOf = (m: Metric, list: Indicator[]): Topic => (m === "kg" ? "Footprint" : list.find((i) => i.id === m)!.topic);
