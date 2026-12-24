"use client";

/** The journey: one question per screen, grouped into the hours of a single day. */
import type { ReactNode } from "react";
import type { GreenPrintState } from "@/store/state";
import type { Place } from "@/components/world/World";
import { STOCK, STOVE } from "@/components/world/scenes";
import { categoryKg, topSource } from "@/engine/calculate";
import { formatKg } from "./format";
import { LightDial, Pic, RoadDial } from "./Pic";

type Answers = GreenPrintState["answers"];
export type Category = "cooking" | "transport" | "food" | "power" | "goods" | "waste" | "profile";
export interface Option { value: string; label: string; note?: string; /** Left out where there is no picture yet. The tile then shows words only. */
  art?: ReactNode; patch: Record<string, unknown> }
export interface Question {
  kind: "question"; id: string; place: Place; title: string; hint?: string; category: Category;
  options: (a: Answers) => Option[]; selected: (a: Answers, s: GreenPrintState) => string | string[] | undefined; multi?: boolean; when?: (a: Answers) => boolean;
}
export interface Beat { kind: "beat"; id: string; place: Place; next: string; big: (s: GreenPrintState) => string; unit: string; text: (s: GreenPrintState) => string; }
export interface Special { kind: "welcome" | "map" | "home" | "reading" | "reveal" | "breakdown" | "actions" | "checkin"; id: string; place: Place }
export type Step = Question | Beat | Special;

export const CHAPTERS: { place: Place; label: string; time: string }[] = [
  { place: "map", label: "Where you live", time: "6 am" }, { place: "home", label: "Home", time: "7 am" }, { place: "kitchen", label: "Kitchen", time: "8 am" },
  { place: "road", label: "On the road", time: "12 noon" }, { place: "market", label: "Market", time: "4 pm" }, { place: "power", label: "Power", time: "8 pm" },
];

const hasGen = (a: Answers) => !!a.power?.hasGenerator;

/** The main fuel, if it is one you buy and store. */
const stocked = (a: Answers) => { const f = a.cooking?.mainFuel; return f && f !== "electric" ? f : undefined; };

const FUELS: { value: keyof typeof STOVE; label: string; art: ReactNode }[] = ([
  ["gas-lpg", "Gas cylinder"], ["kerosene", "Kerosene stove"], ["charcoal", "Charcoal"], ["firewood", "Firewood"], ["electric", "Electric cooker"],
] as const).map(([value, label]) => ({ value, label, art: <Pic n={STOVE[value]} /> }));

const q = (x: Omit<Question, "kind">): Question => ({ kind: "question", ...x });

export const STEPS: Step[] = [
  { kind: "welcome", id: "welcome", place: "welcome" },
  { kind: "map", id: "map", place: "map" },
  { kind: "home", id: "home", place: "home" },
  q({
    id: "home-type", place: "home", category: "profile", title: "What kind of place do you live in?",
    options: () => ([["flat", "A flat", "In a block or estate"], ["room", "Room or self-contain", "In a shared building"], ["bungalow", "A bungalow", "On its own plot"], ["duplex", "A duplex", "Detached, semi or terrace"]] as const).map(([value, label, note]) => ({ value, label, note, patch: { homeType: value } })),
    selected: (_, s) => s.profile.homeType,
  }),

  q({
    id: "cook-main", place: "kitchen", category: "cooking", title: "What’s under the pot most days?",
    options: () => FUELS.map((f) => ({ ...f, patch: { mainFuel: f.value } })), selected: (a) => a.cooking?.mainFuel,
  }),
  q({
    id: "cook-also", place: "kitchen", category: "cooking", title: "Anything else you cook with?", hint: "Pick as many as you use, or none.", multi: true,
    options: (a) => FUELS.filter((f) => f.value !== a.cooking?.mainFuel).map((f) => ({ ...f, patch: {} })), selected: (a) => a.cooking?.secondaryFuels ?? [],
  }),
  q({
    id: "cook-refill", place: "kitchen", category: "cooking", title: "How often do you buy more?",
    when: (a) => !!stocked(a),
    options: (a) => {
      const n = STOCK[stocked(a) ?? "gas-lpg"];
      return [
        { value: "rarely", label: "Every few months", art: <Pic n={n} faint />, patch: { refillFrequency: "rarely" } },
        { value: "monthly", label: "Once a month", art: <Pic n={n} />, patch: { refillFrequency: "monthly" } },
        { value: "fortnightly", label: "Every two weeks", art: <Pic n={n} count={2} />, patch: { refillFrequency: "fortnightly" } },
        { value: "weekly", label: "Every week", art: <Pic n={n} count={4} />, patch: { refillFrequency: "weekly" } },
      ];
    }, selected: (a) => a.cooking?.refillFrequency,
  }),
  q({
    id: "cook-size", place: "kitchen", category: "cooking", title: "How much do you buy each time?", when: (a) => !!stocked(a),
    options: (a) => {
      const f = stocked(a) ?? "gas-lpg", n = STOCK[f];
      const names = { "gas-lpg": ["5 or 6 kg", "12.5 kg", "25 kg or more"], kerosene: ["A few litres", "About 5 litres", "10 litres or more"], charcoal: ["A small nylon", "Half a bag", "A full bag"], firewood: ["A small bundle", "A big bundle", "A cart load"] }[f];
      return (["small", "medium", "large"] as const).map((value, i) => ({ value, label: names[i], art: <Pic n={n} scale={[0.62, 0.82, 1][i]} />, patch: { refillSize: value } }));
    }, selected: (a) => a.cooking?.refillSize,
  }),
  {
    kind: "beat", id: "beat-cooking", place: "kitchen", next: "Get on the road", unit: "of CO₂ a year is your part of the kitchen",
    big: (s) => formatKg(categoryKg(s, "cooking")),
    text: (s) => {
      const f = s.answers.cooking?.mainFuel, also = s.answers.cooking?.secondaryFuels ?? [];
      if (f === "charcoal") return "A bag of charcoal took about four bags’ weight of wood to make. The smoke fills the kitchen too, and whoever cooks breathes it in.";
      if (f === "firewood") return "The forest regrows some of it, but not all. The smoke stays closest to whoever is cooking, so we’ll suggest ways to clear it.";
      if (f === "kerosene") return "Kerosene is heavy on fumes for the heat it gives. There are cleaner ways to the same pot of soup.";
      if (f === "electric") return "No flame and no fumes at home. What’s left comes from how the power is made.";
      return also.includes("charcoal") || also.includes("firewood") ? "Gas keeps your everyday cooking clean. The extra pots on charcoal or wood are what add to this." : "Gas is one of the cleaner ways to cook at home. Small habits can still stretch every cylinder.";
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
    id: "car-share", place: "road", category: "transport", title: "Who’s usually in the car with you?", when: (a) => a.transport?.mainMode === "own-car",
    options: () => [
      { value: "alone", label: "Just me", patch: { carShare: "alone" } },
      { value: "two", label: "One other person", patch: { carShare: "two" } },
      { value: "full", label: "The car is full", patch: { carShare: "full" } },
    ], selected: (a) => a.transport?.carShare,
  }),
  q({
    id: "distance", place: "road", category: "transport", title: "How far do you go on a normal day?", hint: "There and back.", when: (a) => !!a.transport?.mainMode && !["own-car", "walk"].includes(a.transport.mainMode),
    options: () => [
      { value: "short", label: "Around the area", note: "Under 10 km", art: <RoadDial km={5} />, patch: { dailyDistance: "short" } },
      { value: "medium", label: "Across town", note: "10 to 30 km", art: <RoadDial km={18} />, patch: { dailyDistance: "medium" } },
      { value: "long", label: "Far, like Ikorodu to VI", note: "Over 30 km", art: <RoadDial km={45} />, patch: { dailyDistance: "long" } },
    ], selected: (a) => a.transport?.dailyDistance,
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
    id: "flights", place: "road", category: "transport", title: "How many return flights in the last year?",
    options: () => [
      { value: "none", label: "None", art: <Pic n="plane" faint />, patch: { flightsPerYear: "none", flightDestination: undefined } },
      { value: "one-two", label: "One or two", art: <Pic n="plane" />, patch: { flightsPerYear: "one-two" } },
      { value: "several", label: "Three or more", art: <Pic n={["plane", "plane", "plane"]} />, patch: { flightsPerYear: "several" } },
    ], selected: (a) => a.transport?.flightsPerYear,
  }),
  q({
    id: "flight-where", place: "road", category: "transport", title: "Where did you mostly fly?", when: (a) => !!a.transport?.flightsPerYear && a.transport.flightsPerYear !== "none",
    options: () => [
      { value: "nigeria", label: "Within Nigeria", art: <RoadDial km={12} plane />, patch: { flightDestination: "nigeria" } },
      { value: "africa", label: "Within Africa", art: <RoadDial km={26} plane />, patch: { flightDestination: "africa" } },
      { value: "beyond", label: "Further", note: "Europe, Asia, America", art: <RoadDial km={45} plane />, patch: { flightDestination: "beyond" } },
    ], selected: (a) => a.transport?.flightDestination,
  }),
  {
    kind: "beat", id: "beat-transport", place: "road", next: "Go to the market", unit: "of CO₂ a year from how you move",
    big: (s) => formatKg(categoryKg(s, "transport")),
    text: (s) => {
      const t = s.answers.transport, m = t?.mainMode;
      if (topSource(s, "transport") === "flights") return t?.flightDestination === "beyond" ? "The biggest part of this is in the air. One long return flight can outweigh months of daily trips." : "The biggest part of this is in the air. Your daily trips are the smaller part.";
      if (m === "own-car") return t?.carShare === "alone" ? "Every litre of petrol becomes about 2.3 kg of CO₂, and you carry all of it when you drive alone." : "Every litre of petrol becomes about 2.3 kg of CO₂. Sharing the car means you each carry less of it.";
      if (m === "danfo-brt") return "Sharing the ride works. In a full danfo, your part of each kilometre is a small fraction of what a private car puts out.";
      if (m === "walk") return "Your daily movement is as clean as it gets. Anything here comes from longer trips.";
      if (m === "ride-hail") return "This counts your trips and the empty drive to come and get you.";
      return "You cover the distance on very little fuel. Keke and okada put out far less per person than a car.";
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
  q({
    id: "clothes", place: "market", category: "goods", title: "Where do your clothes come from?",
    options: () => [
      { value: "mostly-secondhand", label: "Mostly okrika or passed down", art: <Pic n="clothes" />, patch: { clothingSource: "mostly-secondhand" } },
      { value: "mix", label: "A mix", art: <Pic n={["clothes", "shopbag"]} />, patch: { clothingSource: "mix" } },
      { value: "mostly-new", label: "Mostly bought new", art: <Pic n="shopbag" count={2} />, patch: { clothingSource: "mostly-new" } },
    ], selected: (a) => a.goods?.clothingSource,
  }),
  q({
    id: "devices", place: "market", category: "goods", title: "Any new gadgets this year?", hint: "Phones, TVs, laptops, fridges.",
    options: () => [
      { value: "none", label: "None", art: <Pic n="phone" faint />, patch: { electronicsPerYear: "none" } },
      { value: "one-two", label: "One or two", art: <Pic n="phone" />, patch: { electronicsPerYear: "one-two" } },
      { value: "several", label: "Three or more", art: <Pic n="phone" count={3} />, patch: { electronicsPerYear: "several" } },
    ], selected: (a) => a.goods?.electronicsPerYear,
  }),
  {
    kind: "beat", id: "beat-food", place: "market", next: "Head home for the night", unit: "of CO₂ a year from what you eat",
    big: (s) => formatKg(categoryKg(s, "food")),
    text: (s) => {
      const m = s.answers.food?.redMeatFrequency;
      return m === "rarely" ? "Going easy on beef and goat keeps this low. What’s left is mostly staples, oil and vegetables." : m === "few-week" ? "Beef and goat are a big part of this, even a few times a week. Fish, chicken, eggs and beans carry far less." : "Beef and goat do most of the work here. Fish, chicken, eggs and beans carry far less.";
    },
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
    id: "cooling", place: "power", category: "power", title: "How do you keep cool at home?",
    options: () => [
      { value: "fans", label: "Fans, or open windows", patch: { cooling: "fans" } },
      { value: "one-ac", label: "One AC", patch: { cooling: "one-ac" } },
      { value: "several-ac", label: "Two ACs or more", patch: { cooling: "several-ac" } },
    ], selected: (a) => a.power?.cooling,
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
  q({
    id: "rubbish", place: "power", category: "waste", title: "Last thing tonight. Where does your rubbish go?",
    options: () => [
      { value: "collected", label: "A truck collects it", patch: { disposalMethod: "collected" } },
      { value: "sorted", label: "We sort or compost it", patch: { disposalMethod: "sorted" } },
      { value: "dumped", label: "A heap or gutter nearby", patch: { disposalMethod: "dumped" } },
      { value: "burned", label: "We burn it", patch: { disposalMethod: "burned" } },
    ], selected: (a) => a.waste?.disposalMethod,
  }),
  {
    kind: "beat", id: "beat-power", place: "power", next: "Show me my GreenPrint", unit: "of CO₂ a year is your part of the power",
    big: (s) => formatKg(categoryKg(s, "power")),
    text: (s) => {
      const p = s.answers.power, top = topSource(s, "power");
      if (p?.hasGenerator && top === "grid") return p.cooling !== "fans" ? "The AC is doing more than the generator here. That makes cooling the place to start." : "You only lean on the generator a little, so most of this comes from the grid.";
      if (p?.hasGenerator) return p.hasSolarOrInverter ? "Your panels already take some of the load. The generator is what’s left to shrink." : "When light goes, your generator takes over, and that’s the biggest part of this.";
      return p?.cooling && p.cooling !== "fans" ? "No generator helps a lot. Cooling is what uses most of your power." : "With no generator running, your nights are quieter and cleaner than most.";
    },
  },

  { kind: "reading", id: "reading", place: "result" },
  { kind: "reveal", id: "reveal", place: "result" },
  { kind: "breakdown", id: "breakdown", place: "result" },
  { kind: "actions", id: "actions", place: "result" },
  /* Only reached when someone comes back 30 days after making a promise. */
  { kind: "checkin", id: "checkin", place: "result" },
];

export const visibleSteps = (a: Answers) => STEPS.filter((s) => s.kind !== "question" || !s.when || s.when(a));
