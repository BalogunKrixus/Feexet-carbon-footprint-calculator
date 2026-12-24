/** Run with: npm test. Hand-worked figures for the calculator, and rules every piece of advice must obey. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { FACTORS } from "@/config/factors";
import { ACTIONS } from "@/content/actions";
import { calculate, footprintLines, type Inputs } from "@/engine/calculate";
import { adviceFor, withPromises } from "@/engine/recommend";
import { explain, headline, meaning, strengths } from "@/engine/insights";
import { reportHtml } from "@/engine/report";
import { defaultState } from "@/store/state";
import { isDue, reminderFile } from "@/components/journey/CheckIn";

const person = (over: Inputs["answers"] = {}, size = 1, homeType: Inputs["profile"]["homeType"] = "flat"): Inputs => ({ profile: { firstName: "Ada", state: "Lagos", city: "Ikeja", householdSize: size, homeType }, answers: over });
const kg = (s: Inputs, id: string) => footprintLines(s).find((l) => l.id === id)?.kg ?? 0;
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.5, `${a} is not ${b}`);
const cooking = { mainFuel: "gas-lpg", secondaryFuels: [], refillFrequency: "monthly", refillSize: "medium" } as const;
const power = { gridHoursPerDay: "half-day", hasGenerator: true, generatorType: "small-petrol", generatorFuelPerWeek: "jerry-can", hasSolarOrInverter: false, solarCoveragePercent: 0, hasBorehole: false, cooling: "fans" } as const;
const transport = { mainMode: "own-car", carFuelPerWeek: "moderate", carShare: "alone", interstateFrequency: "never", flightsPerYear: "none" } as const;
const food = { redMeatFrequency: "few-week", foodOrigin: "mixed", eatingOutFrequency: "rarely" } as const;

test("a 12.5 kg cylinder every month is 12 cylinders a year", () => near(kg(person({ cooking: { ...cooking, secondaryFuels: [] } }), "cook-main"), 12 * 12.5 * 3));
test("generator: 25 litres a week for a year", () => near(kg(person({ power }), "gen"), 25 * 52 * 2.31));
test("solar does not shrink fuel the person says they already buy", () => near(kg(person({ power: { ...power, hasSolarOrInverter: true, solarCoveragePercent: 75 } }), "gen"), 25 * 52 * 2.31));
test("panels cut grid power by their share, and an inverter with no panels adds to it", () => {
  const grid = (has: boolean, cover: 0 | 25 | 50 | 75) => kg(person({ power: { ...power, hasSolarOrInverter: has, solarCoveragePercent: cover } }), "grid"), none = grid(false, 0);
  near(grid(true, 25), none * 0.85); near(grid(true, 50), none * 0.65); near(grid(true, 75), none * 0.4); near(grid(true, 0), none * 1.12);
});
test("advice about a fuel only changes that fuel", () => {
  const s = person({ power, transport, food, cooking: { ...cooking, secondaryFuels: ["firewood"] } }), r = calculate(s), at = (ids: string[], id: string) => withPromises(s, r, ids).lines.find((l) => l.id === id)?.kg ?? 0;
  near(at(["dry-wood"], "cook-main"), at([], "cook-main")); near(at(["dry-wood"], "cook-firewood"), at([], "cook-firewood") * 0.9);
});
test("grid: 0.35 kW for 8 hours a day", () => near(kg(person({ power }), "grid"), 0.35 * 8 * 365 * 0.46));
test("once or twice a month is 18 trips a year, not 2", () => near(kg(person({ transport: { ...transport, interstateFrequency: "sometimes" } }), "interstate"), 18 * 700 * 0.035));
test("homes share light and cooking, but not travel, food, shopping or rubbish", () => {
  const all: Inputs["answers"] = { power, transport, food, cooking: { ...cooking, secondaryFuels: [] }, goods: { clothingSource: "mix", electronicsPerYear: "one-two" }, waste: { disposalMethod: "collected" } };
  const one = person(all, 1), five = person(all, 5);
  for (const id of ["gen", "grid", "cook-main"]) near(kg(one, id) / 5, kg(five, id));
  for (const id of ["car", "red-meat", "other-food", "clothes", "devices", "waste"]) near(kg(one, id), kg(five, id));
});
test("sharing a car divides it", () => near(kg(person({ transport: { ...transport, carShare: "two" } }), "car") * 2, kg(person({ transport }), "car")));
test("ordinary Nigerian homes land near the national average of 1.7 tonnes", () => {
  const common = { goods: { clothingSource: "mix", electronicsPerYear: "one-two" }, waste: { disposalMethod: "collected" }, food: { ...food, foodOrigin: "mostly-local" }, cooking: { ...cooking, secondaryFuels: [] } } satisfies Inputs["answers"];
  const bus = { ...transport, mainMode: "danfo-brt", carFuelPerWeek: null, dailyDistance: "medium" } as const;
  const city = calculate(person({ ...common, transport: bus, power: { ...power, generatorFuelPerWeek: "little" } }, 5)).tonnes;
  const village = calculate(person({ ...common, transport: { ...bus, mainMode: "okada", dailyDistance: "short" }, food: { ...common.food, redMeatFrequency: "rarely" }, cooking: { ...cooking, secondaryFuels: [], mainFuel: "firewood", refillFrequency: "weekly", refillSize: "small" }, power: { ...power, hasGenerator: false, generatorType: "none", gridHoursPerDay: "almost-none" } }, 6)).tonnes;
  assert.ok(city > 1.3 && city < 2, `city ${city}`); assert.ok(village > 0.8 && village < 1.5, `village ${village}`);
});
test("no answers means no invented emissions", () => assert.equal(calculate(person()).kg, 0));
test("wood and charcoal factors match their published parts", () => {
  near(10 * FACTORS.emission.firewoodPerKg, 10 * (1.747 * 0.39 + 0.0156 * (0.3 * 27 + 0.004 * 273)));
  near(10 * FACTORS.emission.charcoalPerKg, 10 * (4 * 1.747 * 0.39 + 0.03 * 27 + 0.0295 * (0.2 * 27 + 0.001 * 273)));
});

/** Every combination that matters, thinned so it runs in seconds. */
function* everyone(): Generator<Inputs> {
  let i = 0;
  const pick = <T,>(xs: readonly T[], k: number) => xs[Math.floor(Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453)) % xs.length];
  for (; i < 6000; i++) {
    const main = pick(["gas-lpg", "kerosene", "charcoal", "firewood", "electric"] as const, 1), second = pick(["gas-lpg", "charcoal", "firewood", "electric"] as const, 2), gen = pick(["none", "small-petrol", "mid-petrol", "large-diesel"] as const, 3), solar = pick([0, 25, 50, 75] as const, 4), mode = pick(["own-car", "ride-hail", "danfo-brt", "keke", "okada", "walk"] as const, 5), fl = pick(["none", "one", "two", "several"] as const, 6);
    yield { profile: { firstName: "Ada", state: pick(["Lagos", "Kano", "FCT (Abuja)", "Rivers", "Oyo"], 7), city: "Other", householdSize: 1 + (i % 12), homeType: pick(["room", "flat", "bungalow", "duplex"] as const, 8) }, answers: {
      cooking: { mainFuel: main, secondaryFuels: second === main || i % 3 ? [] : [second], refillFrequency: pick(["rarely", "monthly", "fortnightly", "weekly"] as const, 9), refillSize: pick(["small", "medium", "large"] as const, 10) },
      power: { gridHoursPerDay: pick(["almost-none", "a-few", "half-day", "most-day"] as const, 11), hasGenerator: gen !== "none", generatorType: gen, generatorFuelPerWeek: pick(["little", "a-few", "jerry-can", "two-cans", "drum"] as const, 12), hasSolarOrInverter: solar > 0 || i % 4 === 0, solarCoveragePercent: solar, hasBorehole: gen !== "none" && i % 2 === 0, cooling: pick(["fans", "one-ac", "several-ac"] as const, 13) },
      transport: { mainMode: mode, carFuelPerWeek: mode === "own-car" ? pick(["light", "some", "moderate", "heavy"] as const, 14) : null, carShare: pick(["alone", "two", "full"] as const, 15), dailyDistance: pick(["short", "medium", "long"] as const, 16), interstateFrequency: pick(["never", "sometimes", "often"] as const, 17), flightsPerYear: fl, flightDestination: fl === "none" ? undefined : pick(["nigeria", "africa", "beyond"] as const, 18) },
      food: { redMeatFrequency: pick(["rarely", "few-week", "most-days"] as const, 19), foodOrigin: pick(["mostly-local", "mixed", "mostly-imported"] as const, 20), eatingOutFrequency: pick(["rarely", "sometimes", "often"] as const, 21) },
      goods: { clothingSource: pick(["mostly-new", "mix", "mostly-secondhand"] as const, 22), electronicsPerYear: pick(["none", "one-two", "several"] as const, 23) }, waste: { disposalMethod: pick(["collected", "dumped", "burned", "sorted"] as const, 24) },
    } };
  }
}
test("6,000 different people: totals add up, advice fits, savings are real, no money and no gaps", () => {
  const seen = new Set<string>(), firstPages = new Set<string>(); let min = Infinity, max = 0; const totals: number[] = [];
  for (const s of everyone()) {
    const r = calculate(s), ideas = adviceFor(s, r);
    assert.ok(Math.abs(r.lines.reduce((a, l) => a + l.kg, 0) - r.kg) < 1);
    assert.equal(r.categories.reduce((a, c) => a + c.kg, 0), r.kg); assert.equal(r.categories.reduce((a, c) => a + c.share, 0), 100);
    for (const c of r.categories) assert.equal(r.lines.filter((l) => l.category === c.category).reduce((a, l) => a + (l.shown ?? 0), 0), c.kg);
    assert.ok(ideas.length >= 8, `only ${ideas.length} ideas`);
    assert.equal(new Set(ideas.map((a) => a.id)).size, ideas.length);
    assert.ok(new Set(ideas.slice(0, 6).map((a) => a.category)).size >= 3, "first page covers fewer than 3 topics");
    for (const a of ideas) { seen.add(a.id); assert.ok(a.kg <= r.kg && a.kg >= 0); }
    const every = withPromises(s, r, ideas.map((a) => a.id)); assert.ok(every.kg > 0 && every.kg <= r.kg);
    const words = [headline(s, r), meaning(r), ...strengths(s), ...r.lines.map((l) => explain(l, s)), ...ideas.flatMap((a) => [a.title, a.why, a.first])].join(" ");
    const bad = words.match(/.{30}(₦|naira|undefined|NaN|cheap|afford|save money|\bcosts?\b).{0,20}/i); assert.ok(!bad, bad?.[0]);
    if (s.answers.transport?.mainMode !== "own-car") assert.ok(!ideas.some((a) => ["tyres", "carpool", "next-car"].includes(a.id)));
    if (!s.answers.power?.hasGenerator) assert.ok(!ideas.some((a) => a.id.startsWith("gen-")));
    if (s.profile.homeType === "flat" || s.profile.homeType === "room") assert.ok(!ideas.some((a) => a.id === "roof-solar"));
    firstPages.add(ideas.slice(0, 6).map((a) => a.id).join()); assert.ok(r.low < r.tonnes && r.tonnes < r.high && r.low > 0); totals.push(r.tonnes); min = Math.min(min, r.tonnes); max = Math.max(max, r.tonnes);
  }
  totals.sort((a, b) => a - b);
  const never = ACTIONS.filter((a) => !seen.has(a.id)).map((a) => a.id);
  console.log(`ideas in library ${ACTIONS.length}, never used: ${never.join() || "none"}, different first pages ${firstPages.size}, totals ${min} to ${max}, middle ${totals[3000]}`);
  assert.equal(never.length, 0);
});
test("the report is complete and has no money in it", () => {
  const s = person({ power, transport, food, cooking: { ...cooking, secondaryFuels: [] } }, 4), r = calculate(s);
  const html = reportHtml({ ...defaultState, ...s } , r, adviceFor(s, r).slice(0, 6), false, "24 December 2026");
  assert.doesNotMatch(html, /₦|naira|undefined|NaN/i); assert.match(html, /IPCC/);
});

test("check-in is due 30 days after a promise, and the reminder is a valid calendar file", () => {
  const now = Date.UTC(2027, 0, 30), s = (days: number) => ({ ...defaultState, plan: { addedActions: ["led"], since: now - days * 86_400_000 } });
  assert.equal(isDue(s(29), now), false); assert.equal(isDue(s(30), now), true); assert.equal(isDue(defaultState, now), false);
  const f = reminderFile("Ada", ["Set the AC to 25, and add a fan"], new Date(now));
  assert.match(f, /DTSTART;VALUE=DATE:20270301/); assert.match(f, /25\\, and/); assert.ok(f.startsWith("BEGIN:VCALENDAR\r\n"));
});
