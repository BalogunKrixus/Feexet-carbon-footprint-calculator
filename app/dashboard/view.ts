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

/** The menu stays quiet so Patsy can be the one character on the page: plain line icons, drawn on a 24 by 24 grid. */
export const VIEWS = [
  { id: "overview", label: "Overview", icon: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z" },
  { id: "power", label: "Power", icon: "M13 3 5 13.5h6L10 21l9-11h-6.5z" },
  { id: "cooking", label: "Cooking", icon: "M12 3c.6 3.6 5.5 5.6 5.5 10.8a5.5 5.5 0 0 1-11 0c0-2.2 1-3.8 2.3-5 .2 1.7 1 2.7 2 3.2C10.3 8.8 10.6 5.5 12 3z" },
  { id: "transport", label: "Transport", icon: "M5 5h14a1.5 1.5 0 0 1 1.5 1.5V17h-17V6.5A1.5 1.5 0 0 1 5 5zM3.5 11.5h17M6 17v2.5M18 17v2.5M7 14.3h1.5M15.5 14.3H17" },
  { id: "waste", label: "Waste", icon: "M4 6.5h16M9 6.5V4h6v2.5M6 6.5 7 20h10l1-13.5M10 10.5v5.5M14 10.5v5.5" },
  { id: "cleansweep", label: "CleanSweep", icon: "M15 3.5 11.5 11M7.5 11h8l2.5 9H5zM9.3 15.5 8.5 20M13 15.5l.6 4.5" },
  { id: "states", label: "States", icon: "M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z" },
  { id: "promises", label: "Promises", icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.3l2.8 2.8L16 9.6" },
  { id: "app", label: "App use", icon: "M8 3h8a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 16 21H8a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 8 3zM11 18h2" },
  { id: "people", label: "People and files", icon: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.8 19.5c.3-3.3 2.9-5.2 6.2-5.2s5.9 1.9 6.2 5.2M15.5 4.8a3.5 3.5 0 0 1 0 6.4M17.5 14.7c2.1.7 3.5 2.3 3.7 4.8" },
] as const;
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
