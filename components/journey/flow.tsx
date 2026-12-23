"use client";

/** The journey: one question per screen, grouped into the hours of a single day. */
import type { ReactNode } from "react";
import type { GreenPrintState } from "@/store/state";
import type { Place } from "@/components/world/World";
import { STOCK, STOVE } from "@/components/world/scenes";
import { householdTotals } from "@/engine/calculate";
import { formatKg, formatNaira } from "./format";
import { LightDial, Pic } from "./Pic";

type Answers = GreenPrintState["answers"];
export type Category = "cooking" | "transport" | "food" | "power";
export interface Option { value: string; label: string; note?: string; art: ReactNode; patch: Record<string, unknown> }
export interface Question {
  kind: "question"; id: string; place: Place; title: string; hint?: string; category: Category;
  options: (a: Answers) => Option[]; selected: (a: Answers) => string | string[] | undefined; multi?: boolean; when?: (a: Answers) => boolean;
}
export interface Beat { kind: "beat"; id: string; place: Place; next: string; big: (s: GreenPrintState) => string; unit: string; text: (s: GreenPrintState) => string; }
export interface Special { kind: "welcome" | "map" | "home" | "reading" | "reveal" | "breakdown" | "actions"; id: string; place: Place }
export type Step = Question | Beat | Special;

export const CHAPTERS: { place: Place; label: string; time: string }[] = [
  { place: "map", label: "Where you live", time: "6 am" }, { place: "home", label: "Home", time: "7 am" }, { place: "kitchen", label: "Kitchen", time: "8 am" },
  { place: "road", label: "On the road", time: "12 noon" }, { place: "market", label: "Market", time: "4 pm" }, { place: "power", label: "Power", time: "8 pm" },
];

const hasGen = (a: Answers) => !!a.power?.hasGenerator;

const FUELS: { value: keyof typeof STOVE; label: string; art: ReactNode }[] = ([
  ["gas-lpg", "Gas cylinder"], ["kerosene", "Kerosene stove"], ["charcoal", "Charcoal"], ["firewood", "Firewood"], ["electric", "Electric cooker"],
] as const).map(([value, label]) => ({ value, label, art: <Pic n={STOVE[value]} /> }));

const q = (x: Omit<Question, "kind">): Question => ({ kind: "question", ...x });
const cost = (n: number) => (n > 0 ? ` and about ${formatNaira(n)} of your money` : "");

export const STEPS: Step[] = [
  { kind: "welcome", id: "welcome", place: "welcome" },
  { kind: "map", id: "map", place: "map" },
  { kind: "home", id: "home", place: "home" },

  q({
    id: "cook-main", place: "kitchen", category: "cooking", title: "What’s under the pot most days?",
    options: () => FUELS.map((f) => ({ ...f, patch: { mainFuel: f.value } })), selected: (a) => a.cooking?.mainFuel,
  }),
  q({
    id: "cook-also", place: "kitchen", category: "cooking", title: "Anything else you cook with?", hint: "Pick as many as you use, or none.", multi: true,
    options: (a) => FUELS.filter((f) => f.value !== a.cooking?.mainFuel).map((f) => ({ ...f, patch: {} })), selected: (a) => a.cooking?.secondaryFuels ?? [],
  }),
  q({
    id: "cook-refill", place: "kitchen", category: "cooking", title: "How often do you refill or restock?",
    when: (a) => a.cooking?.mainFuel !== "electric" || !!a.cooking?.secondaryFuels?.length,
    options: (a) => {
      const c = a.cooking, n = STOCK[(c?.mainFuel === "electric" ? c.secondaryFuels[0] : c?.mainFuel) ?? "gas-lpg"];
      return [
        { value: "rarely", label: "Every few months", art: <Pic n={n} faint />, patch: { refillFrequency: "rarely" } },
        { value: "monthly", label: "Once a month", art: <Pic n={n} />, patch: { refillFrequency: "monthly" } },
        { value: "fortnightly", label: "Every two weeks", art: <Pic n={n} count={2} />, patch: { refillFrequency: "fortnightly" } },
        { value: "weekly", label: "Every week", art: <Pic n={n} count={4} />, patch: { refillFrequency: "weekly" } },
      ];
    }, selected: (a) => a.cooking?.refillFrequency,
  }),
  {
    kind: "beat", id: "beat-cooking", place: "kitchen", next: "Get on the road", unit: "of CO₂ a year from your kitchen",
    big: (s) => formatKg(householdTotals(s.answers, s.profile.householdSize).cooking.kg),
    text: (s) => {
      const f = s.answers.cooking?.mainFuel, n = householdTotals(s.answers, s.profile.householdSize).cooking.naira;
      const smoky = f === "charcoal" || f === "firewood";
      return smoky ? `That smoke doesn’t only go up. It fills the kitchen, and whoever is cooking breathes it in. Fuel takes about ${formatNaira(n)} a year.` : `Keeping your household fed takes about ${formatNaira(n)} of cooking fuel a year.`;
    },
  },

  q({
    id: "ride", place: "road", category: "transport", title: "How do you get around most days?",
    options: () => [
      { value: "own-car", label: "My own car", art: <Pic n="i-redcar" />, patch: { mainMode: "own-car" } },
      { value: "ride-hail", label: "Bolt, Uber or inDrive", art: <Pic n="i-navycar" />, patch: { mainMode: "ride-hail", carFuelPerWeek: null } },
      { value: "danfo-brt", label: "Danfo or BRT", art: <Pic n="i-danfo" />, patch: { mainMode: "danfo-brt", carFuelPerWeek: null } },
      { value: "keke", label: "Keke", art: <Pic n="i-keke" />, patch: { mainMode: "keke", carFuelPerWeek: null } },
      { value: "okada", label: "Okada", art: <Pic n="i-okada" />, patch: { mainMode: "okada", carFuelPerWeek: null } },
      { value: "walk", label: "I mostly walk", art: <Pic n="sandals" />, patch: { mainMode: "walk", carFuelPerWeek: null } },
    ], selected: (a) => a.transport?.mainMode,
  }),
  q({
    id: "car-fuel", place: "road", category: "transport", title: "How much petrol does the car drink in a week?", when: (a) => a.transport?.mainMode === "own-car",
    options: () => [
      { value: "light", label: "Under 15 litres", art: <Pic n="jerry" />, patch: { carFuelPerWeek: "light" } },
      { value: "moderate", label: "15 to 35 litres", art: <Pic n="jerry" count={2} />, patch: { carFuelPerWeek: "moderate" } },
      { value: "heavy", label: "Over 35 litres", art: <Pic n="jerry" count={3} />, patch: { carFuelPerWeek: "heavy" } },
    ], selected: (a) => a.transport?.carFuelPerWeek ?? undefined,
  }),
  q({
    id: "interstate", place: "road", category: "transport", title: "How often do you travel to another state by road?",
    options: () => [
      { value: "never", label: "Rarely or never", art: <Pic n="bus" faint />, patch: { interstateFrequency: "never" } },
      { value: "sometimes", label: "Once or twice a month", art: <Pic n="bus" />, patch: { interstateFrequency: "sometimes" } },
      { value: "often", label: "Most weeks", art: <Pic n={["bus", "bus"]} />, patch: { interstateFrequency: "often" } },
    ], selected: (a) => a.transport?.interstateFrequency,
  }),
  q({
    id: "flights", place: "road", category: "transport", title: "Any flights in the last year?",
    options: () => [
      { value: "none", label: "None", art: <Pic n="plane" faint />, patch: { flightsPerYear: "none" } },
      { value: "one-two", label: "One or two", art: <Pic n="plane" />, patch: { flightsPerYear: "one-two" } },
      { value: "several", label: "Three or more", art: <Pic n={["plane", "plane", "plane"]} />, patch: { flightsPerYear: "several" } },
    ], selected: (a) => a.transport?.flightsPerYear,
  }),
  {
    kind: "beat", id: "beat-transport", place: "road", next: "Go to the market", unit: "of CO₂ a year from moving around",
    big: (s) => formatKg(householdTotals(s.answers, s.profile.householdSize).transport.kg),
    text: (s) => {
      const t = householdTotals(s.answers, s.profile.householdSize).transport, m = s.answers.transport?.mainMode;
      if (m === "own-car") return `Every litre of petrol you burn becomes about 2.3 kg of CO₂${t.naira ? `. At today’s pump price, your car takes about ${formatNaira(t.naira)} a year` : ""}.`;
      if (m === "danfo-brt") return "Sharing the ride works. Each kilometre in a danfo puts out about a third of what a private car does.";
      if (m === "walk") return "Your daily movement is as clean as it gets. Anything here comes from longer trips.";
      return "Keke, okada and shared rides all put out less per kilometre than driving alone in your own car.";
    },
  },

  q({
    id: "meat", place: "market", category: "food", title: "How often is there beef or goat on your plate?",
    options: () => [
      { value: "rarely", label: "Once a month or less", art: <Pic n="beanplate" />, patch: { redMeatFrequency: "rarely" } },
      { value: "few-week", label: "A few times a week", art: <Pic n={["beefplate", "beanplate"]} />, patch: { redMeatFrequency: "few-week" } },
      { value: "most-days", label: "Most days", art: <Pic n="beefplate" />, patch: { redMeatFrequency: "most-days" } },
    ], selected: (a) => a.food?.redMeatFrequency,
  }),
  q({
    id: "origin", place: "market", category: "food", title: "Where does your food come from?",
    options: () => [
      { value: "mostly-local", label: "Local markets", art: <Pic n="basket" />, patch: { foodOrigin: "mostly-local" } },
      { value: "mixed", label: "A bit of both", art: <Pic n={["basket", "shopbag"]} />, patch: { foodOrigin: "mixed" } },
      { value: "mostly-imported", label: "Supermarkets, imported", art: <Pic n="shopbag" />, patch: { foodOrigin: "mostly-imported" } },
    ], selected: (a) => a.food?.foodOrigin,
  }),
  q({
    id: "eat-out", place: "market", category: "food", title: "How often do you eat out or order in?",
    options: () => [
      { value: "rarely", label: "Rarely, I cook", art: <Pic n="pot" />, patch: { eatingOutFrequency: "rarely" } },
      { value: "sometimes", label: "Once or twice a week", art: <Pic n="takeaway" />, patch: { eatingOutFrequency: "sometimes" } },
      { value: "often", label: "Most days", art: <Pic n={["takeaway", "takeaway", "takeaway"]} />, patch: { eatingOutFrequency: "often" } },
    ], selected: (a) => a.food?.eatingOutFrequency,
  }),
  {
    kind: "beat", id: "beat-food", place: "market", next: "Head home for the night", unit: "of CO₂ a year from food",
    big: (s) => formatKg(householdTotals(s.answers, s.profile.householdSize).food.kg),
    text: (s) => s.answers.food?.redMeatFrequency === "rarely" ? "Going easy on beef and goat keeps this low. They carry far more emissions than chicken, fish or beans." : "Beef and goat do most of the work here. They carry far more emissions than chicken, fish or beans.",
  },

  q({
    id: "grid", place: "power", category: "power", title: "How much light does NEPA give you in a day?",
    options: () => [
      { value: "almost-none", label: "Almost none", note: "0 to 2 hours", art: <LightDial hours={1.5} />, patch: { gridHoursPerDay: "almost-none" } },
      { value: "a-few", label: "A few hours", note: "2 to 5 hours", art: <LightDial hours={4} />, patch: { gridHoursPerDay: "a-few" } },
      { value: "half-day", label: "Half the day", note: "Around 6 to 10", art: <LightDial hours={9} />, patch: { gridHoursPerDay: "half-day" } },
      { value: "most-day", label: "Most of the day", note: "Over 10 hours", art: <LightDial hours={18} />, patch: { gridHoursPerDay: "most-day" } },
    ], selected: (a) => a.power?.gridHoursPerDay,
  }),
  q({
    id: "gen", place: "power", category: "power", title: "When light goes, what do you put on?",
    options: () => [
      { value: "none", label: "No generator", art: <Pic n="lantern" />, patch: { hasGenerator: false, generatorType: "none", generatorFuelPerWeek: "a-few", hasBorehole: false } },
      { value: "small-petrol", label: "I pass my neighbour", note: "Small petrol", art: <Pic n="gen1" />, patch: { hasGenerator: true, generatorType: "small-petrol" } },
      { value: "mid-petrol", label: "Midsize petrol", art: <Pic n="gen2" />, patch: { hasGenerator: true, generatorType: "mid-petrol" } },
      { value: "large-diesel", label: "Big diesel", art: <Pic n="gen3" />, patch: { hasGenerator: true, generatorType: "large-diesel" } },
    ], selected: (a) => a.power?.generatorType,
  }),
  q({
    id: "gen-fuel", place: "power", category: "power", title: "How much fuel does it take in a week?", when: hasGen,
    options: () => [
      { value: "a-few", label: "Under 10 litres", art: <Pic n="bottle" />, patch: { generatorFuelPerWeek: "a-few" } },
      { value: "jerry-can", label: "10 to 40 litres", art: <Pic n="jerry" count={2} />, patch: { generatorFuelPerWeek: "jerry-can" } },
      { value: "two-cans", label: "40 to 80 litres", art: <Pic n="jerry" count={4} />, patch: { generatorFuelPerWeek: "two-cans" } },
      { value: "drum", label: "A drum or more", note: "Over 80 litres", art: <Pic n="drum" />, patch: { generatorFuelPerWeek: "drum" } },
    ], selected: (a) => a.power?.generatorFuelPerWeek,
  }),
  q({
    id: "solar", place: "power", category: "power", title: "Any solar or inverter at home?",
    options: () => ([[0, "None"], [25, "Fans and lights"], [50, "Half the house"], [75, "Almost everything"]] as const).map(([v, label]) => ({
      value: String(v), label, art: v === 0 ? <Pic n="panels" faint /> : v === 25 ? <Pic n="panel1" /> : v === 50 ? <Pic n="panels" /> : <Pic n={["panels", "panels"]} />, patch: { hasSolarOrInverter: v > 0, solarCoveragePercent: v },
    })), selected: (a) => a.power?.solarCoveragePercent?.toString(),
  }),
  q({
    id: "borehole", place: "power", category: "power", title: "Does the generator also pump your water?", when: hasGen,
    options: () => [
      { value: "yes", label: "Yes, the borehole", art: <Pic n="tank" />, patch: { hasBorehole: true } },
      { value: "no", label: "No", art: <Pic n="tank" faint />, patch: { hasBorehole: false } },
    ], selected: (a) => (a.power?.hasBorehole === undefined ? undefined : a.power.hasBorehole ? "yes" : "no"),
  }),
  {
    kind: "beat", id: "beat-power", place: "power", next: "Show me my GreenPrint", unit: "of CO₂ a year to keep the lights on",
    big: (s) => formatKg(householdTotals(s.answers, s.profile.householdSize).power.kg),
    text: (s) => { const n = householdTotals(s.answers, s.profile.householdSize).power.naira; return hasGen(s.answers) ? `When light goes, your generator takes over. Power at home costs${cost(n).replace(" and", "").replace(" of your money", " a year")}, and most of it is burned as fuel.` : `With no generator running, your nights are quieter and cleaner than most. Power costs about ${formatNaira(n)} a year.`; },
  },

  { kind: "reading", id: "reading", place: "result" },
  { kind: "reveal", id: "reveal", place: "result" },
  { kind: "breakdown", id: "breakdown", place: "result" },
  { kind: "actions", id: "actions", place: "result" },
];

export const visibleSteps = (a: Answers) => STEPS.filter((s) => s.kind !== "question" || !s.when || s.when(a));
