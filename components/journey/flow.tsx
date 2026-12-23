"use client";

/** The journey: one question per screen, grouped into the hours of a single day. */
import type { ReactNode } from "react";
import type { GreenPrintState } from "@/store/state";
import type { Place } from "@/components/world/World";
import { FuelStock } from "@/components/world/scenes";
import { householdTotals } from "@/engine/calculate";
import { formatKg, formatNaira } from "./format";
import {
  At, Basket, Bottle, Bucket, Bus, C, Candle, Car, CharcoalStove, Danfo, Drum, ElectricCooker, FAMILY, Firewood, GasBurner, GenLarge, GenMid, GenSmall,
  JerryCan, Keke, KeroStove, LightDial, Okada, Person, Plane, Pot, ShopBag, Takeaway, WaterTank, WeekPlates,
} from "@/components/world/art";

type Answers = GreenPrintState["answers"];
export type Category = "cooking" | "transport" | "food" | "power";
export interface Option { value: string; label: string; note?: string; art: ReactNode; box?: [number, number]; patch: Record<string, unknown> }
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

const row = (n: number, gap: number, el: ReactNode, s = 1) => <>{Array.from({ length: n }, (_, i) => <At key={i} x={(i - (n - 1) / 2) * gap} s={s}>{el}</At>)}</>;
const hasGen = (a: Answers) => !!a.power?.hasGenerator;

const FUELS: { value: string; label: string; art: ReactNode; box: [number, number] }[] = [
  { value: "gas-lpg", label: "Gas cylinder", art: <At x={-4}><GasBurner /></At>, box: [230, 130] },
  { value: "kerosene", label: "Kerosene stove", art: <KeroStove />, box: [150, 124] },
  { value: "charcoal", label: "Charcoal", art: <CharcoalStove />, box: [150, 132] },
  { value: "firewood", label: "Firewood", art: <Firewood />, box: [210, 104] },
  { value: "electric", label: "Electric cooker", art: <ElectricCooker />, box: [190, 96] },
];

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
      const el = <FuelStock fuel={a.cooking?.mainFuel === "electric" ? a.cooking.secondaryFuels[0] : a.cooking?.mainFuel} />;
      const box: [number, number] = [330, 132];
      return [
        { value: "rarely", label: "Every few months", box, art: <g opacity={0.4}>{el}</g>, patch: { refillFrequency: "rarely" } },
        { value: "monthly", label: "Once a month", box, art: el, patch: { refillFrequency: "monthly" } },
        { value: "fortnightly", label: "Every two weeks", box, art: row(2, 104, el), patch: { refillFrequency: "fortnightly" } },
        { value: "weekly", label: "Every week", box, art: row(4, 82, el, 0.8), patch: { refillFrequency: "weekly" } },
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
      { value: "own-car", label: "My own car", art: <Car />, box: [320, 140], patch: { mainMode: "own-car" } },
      { value: "ride-hail", label: "Bolt, Uber or inDrive", art: <Car body={C.navy} pin />, box: [320, 240], patch: { mainMode: "ride-hail", carFuelPerWeek: null } },
      { value: "danfo-brt", label: "Danfo or BRT", art: <Danfo />, box: [360, 220], patch: { mainMode: "danfo-brt", carFuelPerWeek: null } },
      { value: "keke", label: "Keke", art: <Keke />, box: [260, 180], patch: { mainMode: "keke", carFuelPerWeek: null } },
      { value: "okada", label: "Okada", art: <Okada />, box: [250, 180], patch: { mainMode: "okada", carFuelPerWeek: null } },
      { value: "walk", label: "I mostly walk", art: <Person look={FAMILY[1].look} walking />, box: [240, 176], patch: { mainMode: "walk", carFuelPerWeek: null } },
    ], selected: (a) => a.transport?.mainMode,
  }),
  q({
    id: "car-fuel", place: "road", category: "transport", title: "How much petrol does the car drink in a week?", when: (a) => a.transport?.mainMode === "own-car",
    options: () => [
      { value: "light", label: "Under 15 litres", art: <JerryCan color={C.coral} />, box: [240, 104], patch: { carFuelPerWeek: "light" } },
      { value: "moderate", label: "15 to 35 litres", art: row(2, 78, <JerryCan color={C.coral} />), box: [240, 104], patch: { carFuelPerWeek: "moderate" } },
      { value: "heavy", label: "Over 35 litres", art: row(3, 76, <JerryCan color={C.coral} />), box: [240, 104], patch: { carFuelPerWeek: "heavy" } },
    ], selected: (a) => a.transport?.carFuelPerWeek ?? undefined,
  }),
  q({
    id: "interstate", place: "road", category: "transport", title: "How often do you travel to another state by road?",
    options: () => [
      { value: "never", label: "Rarely or never", art: <g opacity={0.35}><Bus /></g>, box: [380, 260], patch: { interstateFrequency: "never" } },
      { value: "sometimes", label: "Once or twice a month", art: <Bus />, box: [380, 260], patch: { interstateFrequency: "sometimes" } },
      { value: "often", label: "Most weeks", art: <><At y={-140} x={20} s={0.62}><Bus /></At><At x={-10} s={0.85}><Bus /></At></>, box: [380, 260], patch: { interstateFrequency: "often" } },
    ], selected: (a) => a.transport?.interstateFrequency,
  }),
  q({
    id: "flights", place: "road", category: "transport", title: "Any flights in the last year?",
    options: () => [
      { value: "none", label: "None", art: <g opacity={0.3}><At y={-50}><Plane /></At></g>, box: [280, 190], patch: { flightsPerYear: "none" } },
      { value: "one-two", label: "One or two", art: <At y={-50}><Plane /></At>, box: [280, 190], patch: { flightsPerYear: "one-two" } },
      { value: "several", label: "Three or more", art: <><At x={-44} y={-124} s={0.55}><Plane /></At><At x={50} y={-78} s={0.6}><Plane /></At><At x={-30} y={-24} s={0.7}><Plane /></At></>, box: [280, 190], patch: { flightsPerYear: "several" } },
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
      { value: "rarely", label: "Once a month or less", art: <WeekPlates n={0} />, box: [200, 124], patch: { redMeatFrequency: "rarely" } },
      { value: "few-week", label: "A few times a week", art: <WeekPlates n={2} />, box: [200, 124], patch: { redMeatFrequency: "few-week" } },
      { value: "most-days", label: "Most days", art: <WeekPlates n={5} />, box: [200, 124], patch: { redMeatFrequency: "most-days" } },
    ], selected: (a) => a.food?.redMeatFrequency,
  }),
  q({
    id: "origin", place: "market", category: "food", title: "Where does your food come from?",
    options: () => [
      { value: "mostly-local", label: "Local markets", art: <Basket />, box: [230, 140], patch: { foodOrigin: "mostly-local" } },
      { value: "mixed", label: "A bit of both", art: <><At x={-50} s={0.8}><Basket /></At><At x={56} s={0.85}><ShopBag /></At></>, box: [230, 140], patch: { foodOrigin: "mixed" } },
      { value: "mostly-imported", label: "Supermarkets, imported", art: <ShopBag />, box: [230, 140], patch: { foodOrigin: "mostly-imported" } },
    ], selected: (a) => a.food?.foodOrigin,
  }),
  q({
    id: "eat-out", place: "market", category: "food", title: "How often do you eat out or order in?",
    options: () => [
      { value: "rarely", label: "Rarely, I cook", art: <Pot />, box: [250, 130], patch: { eatingOutFrequency: "rarely" } },
      { value: "sometimes", label: "Once or twice a week", art: <Takeaway />, box: [250, 130], patch: { eatingOutFrequency: "sometimes" } },
      { value: "often", label: "Most days", art: <><At y={-58} s={0.8}><Takeaway /></At><At x={-52} s={0.8}><Takeaway /></At><At x={52} s={0.8}><Takeaway /></At></>, box: [250, 130], patch: { eatingOutFrequency: "often" } },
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
      { value: "almost-none", label: "Almost none", note: "0 to 2 hours", art: <LightDial hours={1.5} />, box: [230, 136], patch: { gridHoursPerDay: "almost-none" } },
      { value: "a-few", label: "A few hours", note: "2 to 5 hours", art: <LightDial hours={4} />, box: [230, 136], patch: { gridHoursPerDay: "a-few" } },
      { value: "half-day", label: "Half the day", note: "Around 6 to 10", art: <LightDial hours={9} />, box: [230, 136], patch: { gridHoursPerDay: "half-day" } },
      { value: "most-day", label: "Most of the day", note: "Over 10 hours", art: <LightDial hours={18} />, box: [230, 136], patch: { gridHoursPerDay: "most-day" } },
    ], selected: (a) => a.power?.gridHoursPerDay,
  }),
  q({
    id: "gen", place: "power", category: "power", title: "When light goes, what do you put on?",
    options: () => [
      { value: "none", label: "No generator", art: <Candle />, box: [290, 184], patch: { hasGenerator: false, generatorType: "none", generatorFuelPerWeek: "a-few", hasBorehole: false } },
      { value: "small-petrol", label: "I pass my neighbour", note: "Small petrol", art: <GenSmall />, box: [290, 184], patch: { hasGenerator: true, generatorType: "small-petrol" } },
      { value: "mid-petrol", label: "Midsize petrol", art: <GenMid />, box: [290, 184], patch: { hasGenerator: true, generatorType: "mid-petrol" } },
      { value: "large-diesel", label: "Big diesel", art: <GenLarge />, box: [290, 184], patch: { hasGenerator: true, generatorType: "large-diesel" } },
    ], selected: (a) => a.power?.generatorType,
  }),
  q({
    id: "gen-fuel", place: "power", category: "power", title: "How much fuel does it take in a week?", when: hasGen,
    options: () => [
      { value: "a-few", label: "Under 10 litres", art: <Bottle />, box: [300, 134], patch: { generatorFuelPerWeek: "a-few" } },
      { value: "jerry-can", label: "10 to 40 litres", art: row(2, 78, <JerryCan />), box: [300, 134], patch: { generatorFuelPerWeek: "jerry-can" } },
      { value: "two-cans", label: "40 to 80 litres", art: row(4, 72, <JerryCan />), box: [300, 134], patch: { generatorFuelPerWeek: "two-cans" } },
      { value: "drum", label: "A drum or more", note: "Over 80 litres", art: <Drum />, box: [300, 134], patch: { generatorFuelPerWeek: "drum" } },
    ], selected: (a) => a.power?.generatorFuelPerWeek,
  }),
  q({
    id: "solar", place: "power", category: "power", title: "Any solar or inverter at home?",
    options: () => ([[0, "None"], [25, "Fans and lights"], [50, "Half the house"], [75, "Almost everything"]] as const).map(([v, label]) => ({
      value: String(v), label, box: [250, 130] as [number, number], art: <MiniRoof n={v / 25} />, patch: { hasSolarOrInverter: v > 0, solarCoveragePercent: v },
    })), selected: (a) => a.power?.solarCoveragePercent?.toString(),
  }),
  q({
    id: "borehole", place: "power", category: "power", title: "Does the generator also pump your water?", when: hasGen,
    options: () => [
      { value: "yes", label: "Yes, the borehole", art: <WaterTank />, box: [420, 320], patch: { hasBorehole: true } },
      { value: "no", label: "No", art: <At s={1.7}><Bucket /></At>, box: [420, 320], patch: { hasBorehole: false } },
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

function MiniRoof({ n }: { n: number }) {
  return (
    <g>
      <path d="M-90 0V-44H90V0Z" fill={C.wall} /><path d="M-112 -42L-80 -118H80L112 -42Z" fill={C.roof} /><path d="M-16 0V-32H16V0Z" fill={C.woodDark} />
      <path d="M-66 -34h28v18h-28zM38 -34h28v18h-28z" fill={n ? "#FFD873" : C.glass} />
      {Array.from({ length: n === 3 ? 4 : n }, (_, i) => <path key={i} d={`M${-74 + i * 38} -58l8 -46h28l-6 46z`} fill="#0E3F73" stroke="#D5E4EC" strokeWidth={3} />)}
    </g>
  );
}

export const visibleSteps = (a: Answers) => STEPS.filter((s) => s.kind !== "question" || !s.when || s.when(a));
