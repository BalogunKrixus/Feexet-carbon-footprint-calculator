import { ACTIONS, type Action, type Facts, type When } from "@/content/actions";
import type { GreenPrintState, Result } from "@/store/state";
import { summarise } from "./calculate";

type Input = Pick<GreenPrintState, "profile" | "answers">;
export interface Advice { id: string; category: Action["category"]; when: When; title: string; why: string; first: string; good?: string; /** kg a year, on its own */ kg: number }

export function factsOf({ profile, answers: a }: Input, result: Result): Facts {
  return {
    name: profile.firstName, people: Math.max(1, profile.householdSize), home: profile.homeType ?? "flat", state: profile.state, city: profile.city,
    power: a.power ?? {}, travel: a.transport ?? {}, cooking: a.cooking ?? {}, food: a.food ?? {}, goods: a.goods ?? {}, waste: a.waste ?? {},
    kg: Object.fromEntries(result.lines.map((l) => [l.id, l.kg])),
  };
}

/** The footprint with a set of promises kept. Promises on the same source multiply, so savings are never counted twice. */
export function withPromises(input: Input, result: Result, ids: string[]): Result {
  if (!ids.length) return result;
  const f = factsOf(input, result), left: Record<string, number> = {};
  for (const a of ACTIONS) if (ids.includes(a.id) && a.cut && a.if(f)) for (const [line, x] of Object.entries(a.cut(f))) left[line] = (left[line] ?? 1) * x;
  return summarise(result.lines.map((l) => ({ ...l, kg: l.kg * (left[l.id] ?? 1) })));
}

/** Every idea that fits this person, most useful first, mixed so that no single topic fills the page. */
export function adviceFor(input: Input, result: Result): Advice[] {
  const f = factsOf(input, result), say = (t: string | ((f: Facts) => string)) => (typeof t === "string" ? t : t(f));
  const all = ACTIONS.filter((a) => a.if(f)).map((a): Advice => ({
    id: a.id, category: a.category, when: a.when, title: say(a.title), why: a.why(f), first: say(a.first), good: a.good,
    kg: a.cut ? Math.max(0, result.kg - withPromises(input, result, [a.id]).kg) : 0,
  })).filter((a) => a.good || a.kg >= 2);
  // Ease counts: something you can begin this week outranks a slightly larger saving that takes a year.
  const ease: Record<When, number> = { week: 1.35, months: 1, bigger: 0.8 };
  // Smoke, carbon monoxide and road safety matter whatever the carbon says.
  const urgent: Record<string, number> = { "cook-air": 260, "gen-outside": 200, "stop-burning": 200, helmet: 160, drains: 90 };
  const pool = all.map((a) => ({ a, v: a.kg * ease[a.when] + (urgent[a.id] ?? (a.good ? 12 : 0)) })).sort((x, y) => y.v - x.v);
  const out: Advice[] = [], seen: Partial<Record<string, number>> = {};
  while (pool.length) {
    // Each further idea from the same topic has to be worth more to come next, and the first six cover at least three topics.
    let best = 0, score = -1;
    pool.forEach((p, i) => { const n = seen[p.a.category] ?? 0, s = out.length < 6 && n >= 2 ? 0 : p.v * Math.pow(0.55, n); if (s > score) { score = s; best = i; } });
    const [{ a }] = pool.splice(best, 1);
    seen[a.category] = (seen[a.category] ?? 0) + 1;
    out.push(a);
  }
  return out;
}
