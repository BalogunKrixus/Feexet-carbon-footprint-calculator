/**
 * The script. Patsy asks one thing at a time, and every answer gives him something to do and say.
 * Everything that changes a number lives in `patch`; everything he acts out lives in `act`.
 */
import type { GreenPrintState } from "@/store/state";
import type { Act, Place, Sprite } from "@/components/guide/cast";
import { categoryKg, topSource } from "@/engine/calculate";
import { formatKg } from "./format";

type Answers = GreenPrintState["answers"];
export type Category = "cooking" | "transport" | "food" | "power" | "goods" | "waste" | "profile";
export interface Option { value: string; label: string; note?: string; art?: Sprite; patch: Record<string, unknown>; act: Act }
export interface Question {
  kind: "question"; id: string; place: Place; title: string | ((a: Answers) => string); hint?: string | ((a: Answers) => string | undefined); category: Category; act: Act;
  options: (a: Answers) => Option[]; selected: (a: Answers, s: GreenPrintState) => string | string[] | undefined; multi?: boolean; when?: (a: Answers) => boolean;
}
export interface Beat { kind: "beat"; id: string; place: Place; category: "cooking" | "transport" | "food" | "power"; next: string; big: (s: GreenPrintState) => string; unit: string; text: (s: GreenPrintState) => string }
export interface Special { kind: "consent" | "welcome" | "name" | "map" | "home" | "reading" | "reveal" | "means" | "compare" | "good" | "parts" | "ideas" | "finish" | "actions" | "checkin"; id: string; place: Place }
export type Step = Question | Beat | Special;

const q = (x: Omit<Question, "kind">): Question => ({ kind: "question", ...x });
/** The main fuel, if it is one you buy and store. */
const stocked = (a: Answers) => { const f = a.cooking?.mainFuel; return f && f !== "electric" ? f : undefined; };

const FUELS: { value: "gas-lpg" | "kerosene" | "charcoal" | "firewood" | "electric"; label: string; art: Sprite; act: Act }[] = [
  { value: "gas-lpg", label: "Cooking gas", art: "gas", act: { pose: "stir", prop: "gas", fx: "steam", say: "Blue flame, quick pot. Smells good already." } },
  { value: "kerosene", label: "Kerosene stove", art: "kero", act: { pose: "stink", prop: "kero", fx: "smoke", say: "Whew. That smell gets into everything." } },
  { value: "charcoal", label: "Charcoal", art: "coal", act: { pose: "fanning", fx: "smoke", say: "Fan it, fan it… it’s catching!" } },
  { value: "firewood", label: "Firewood", art: "wood", act: { pose: "cough", prop: "wood", fx: "smoke", say: "Cough! The smoke always finds me." } },
  { value: "electric", label: "Electric cooker", art: "electric", act: { pose: "stir", prop: "electric", fx: "steam", say: "No flame at all. Quick, before light goes." } },
];
/** What to call the fuel in a sentence, so no question ever says "it". */
const FUEL_WORD = { "gas-lpg": "cooking gas", kerosene: "kerosene", charcoal: "charcoal", firewood: "firewood", electric: "electricity" } as const;
const fuelWord = (a: Answers) => FUEL_WORD[a.cooking?.mainFuel ?? "gas-lpg"];
export const STOCK: Record<"gas-lpg" | "kerosene" | "charcoal" | "firewood", Sprite> = { "gas-lpg": "cylinder", kerosene: "keg", charcoal: "coalsack", firewood: "bundle" };

/** The screens of the ending that you step through. */
export const ENDING = ["reveal", "means", "compare", "good", "parts", "ideas", "finish"];
export const CHAPTERS: Place[] = ["map", "home", "kitchen", "road", "market", "power"];

export const STEPS: Step[] = [
  { kind: "welcome", id: "welcome", place: "hello" },
  { kind: "name", id: "name", place: "hello" },
  { kind: "map", id: "map", place: "map" },
  { kind: "home", id: "home", place: "home" },
  q({
    id: "home-type", place: "home", category: "profile", title: "And what kind of home is it?", act: { pose: "ready" },
    options: () => [
      { value: "flat", label: "A flat", note: "In a block or estate", patch: {}, act: { pose: "wave", prop: "flat", at: "behind", say: "Hello, upstairs neighbours!" } },
      { value: "room", label: "Room or self-contain", note: "In a shared building", patch: {}, act: { pose: "delight", prop: "room", at: "behind", say: "Somebody to greet at every door. Nice." } },
      { value: "bungalow", label: "A bungalow", note: "On its own plot", patch: {}, act: { pose: "proud", prop: "bungalow", at: "behind", say: "No stairs. My legs thank you." } },
      { value: "duplex", label: "A duplex", note: "Detached, semi or terrace", patch: {}, act: { pose: "present", prop: "duplex", at: "behind", say: "Upstairs and downstairs! Which room is mine?" } },
    ],
    selected: (_, s) => s.profile.homeType,
  }),

  q({
    id: "cook-main", place: "kitchen", category: "cooking", title: "I’m hungry! What do you cook with most days?", act: { pose: "eat" },
    options: () => FUELS.map((f) => ({ ...f, patch: { mainFuel: f.value } })), selected: (a) => a.cooking?.mainFuel,
  }),
  q({
    id: "cook-also", place: "kitchen", category: "cooking", title: (a) => `Apart from ${fuelWord(a)}, what else do you cook with?`, hint: "Pick all that you use, or none.", multi: true, act: { pose: "think" },
    options: (a) => FUELS.filter((f) => f.value !== a.cooking?.mainFuel).map((f) => ({ ...f, patch: {}, act: { ...f.act, say: undefined } })), selected: (a) => a.cooking?.secondaryFuels ?? [],
  }),
  q({
    id: "cook-refill", place: "kitchen", category: "cooking", title: (a) => (a.cooking?.mainFuel === "gas-lpg" ? "How often do you refill your cooking gas?" : `How often do you buy ${fuelWord(a)}?`), act: { pose: "think" }, when: (a) => !!stocked(a),
    options: (a) => {
      const prop = STOCK[stocked(a) ?? "gas-lpg"];
      return [
        { value: "rarely", label: "Every few months", patch: { refillFrequency: "rarely" }, act: { pose: "lift", prop, at: "hands", size: 0.7, say: "Easy. I can hold this all day." } },
        { value: "monthly", label: "Once a month", patch: { refillFrequency: "monthly" }, act: { pose: "lift", prop, at: "hands", say: "One a month. Not too bad." } },
        { value: "fortnightly", label: "Every two weeks", patch: { refillFrequency: "fortnightly" }, act: { pose: "strain", prop, at: "hands", size: 1.15, say: "Two a month… my arms!" } },
        { value: "weekly", label: "Every week", patch: { refillFrequency: "weekly" }, act: { pose: "strain", prop, at: "hands", size: 1.3, say: "Every week?! Somebody help me!" } },
      ];
    }, selected: (a) => a.cooking?.refillFrequency,
  }),
  q({
    id: "cook-size", place: "kitchen", category: "cooking", title: (a) => `How much ${fuelWord(a)} do you ${a.cooking?.mainFuel === "gas-lpg" ? "refill" : "buy"} each time?`, act: { pose: "ready" }, when: (a) => !!stocked(a),
    options: (a) => {
      const f = stocked(a) ?? "gas-lpg", prop = STOCK[f];
      const names = { "gas-lpg": ["5 or 6 kg", "12.5 kg", "25 kg or more"], kerosene: ["A few litres", "About 5 litres", "10 litres or more"], charcoal: ["A small nylon", "Half a bag", "A full bag"], firewood: ["A small bundle", "A big bundle", "A cart load"] }[f];
      return [
        { value: "small", label: names[0], patch: { refillSize: "small" }, act: { pose: "lift", prop, at: "hands", size: 0.6, say: "Light as a feather." } },
        { value: "medium", label: names[1], patch: { refillSize: "medium" }, act: { pose: "lift", prop, at: "hands", size: 0.95, say: "Got it. Steady…" } },
        { value: "large", label: names[2], patch: { refillSize: "large" }, act: { pose: "strain", prop, at: "hands", size: 1.35, say: "Is there an elephant in here?" } },
      ];
    }, selected: (a) => a.cooking?.refillSize,
  }),
  {
    kind: "beat", id: "beat-cooking", place: "kitchen", category: "cooking", next: "Let’s hit the road", unit: "of carbon a year from your cooking",
    big: (s) => formatKg(categoryKg(s, "cooking")),
    text: (s) => {
      const f = s.answers.cooking?.mainFuel, also = s.answers.cooking?.secondaryFuels ?? [];
      if (f === "charcoal") return "It takes about four bags of wood to make one bag of charcoal. And whoever cooks breathes in the smoke.";
      if (f === "firewood") return "Some of the forest grows back, but not all of it. The smoke stays with whoever is cooking.";
      if (f === "kerosene") return "Kerosene gives a lot of fumes for a little heat. There are cleaner ways to the same pot of soup.";
      if (f === "electric") return "No fumes at home. What’s left comes from how the power is made.";
      return also.includes("charcoal") || also.includes("firewood") ? "Gas keeps your everyday cooking clean. The charcoal and wood on the side add to this." : "Gas is one of the cleaner ways to cook. Small habits can stretch every cylinder.";
    },
  },

  q({
    id: "ride", place: "road", category: "transport", title: "Off we go! How do you get around most days?", act: { pose: "walk" },
    options: () => [
      { value: "own-car", label: "My own car", patch: { mainMode: "own-car" }, act: { pose: "car", fx: "drive", say: "Seat belts on!" } },
      { value: "ride-hail", label: "Bolt, Uber or inDrive", patch: { mainMode: "ride-hail", carFuelPerWeek: null }, act: { pose: "taxi", fx: "drive", say: "Driver, I’m at the junction. I’m the round one." } },
      { value: "danfo-brt", label: "Danfo or BRT", patch: { mainMode: "danfo-brt", carFuelPerWeek: null }, act: { pose: "danfo", fx: "drive", say: "Hold on! He no dey wait!" } },
      { value: "keke", label: "Keke", patch: { mainMode: "keke", carFuelPerWeek: null }, act: { pose: "keke", fx: "drive", say: "Small engine, big spirit." } },
      { value: "okada", label: "Okada", patch: { mainMode: "okada", carFuelPerWeek: null }, act: { pose: "okada", fx: "drive", say: "Helmet first. Now hold me tight!" } },
      { value: "walk", label: "I mostly walk", patch: { mainMode: "walk", carFuelPerWeek: null }, act: { pose: "walk", fx: "stroll", say: "This is what these legs are for!" } },
    ], selected: (a) => a.transport?.mainMode,
  }),
  q({
    id: "car-fuel", place: "road", category: "transport", title: "How much petrol does your car use in a week?", act: { pose: "car" }, when: (a) => a.transport?.mainMode === "own-car",
    options: () => [
      { value: "light", label: "Under 10 litres", patch: { carFuelPerWeek: "light" }, act: { pose: "lift", prop: "keg", at: "hands", size: 0.8, say: "It only sips. Good car." } },
      { value: "some", label: "10 to 20 litres", patch: { carFuelPerWeek: "some" }, act: { pose: "lift", prop: "keg", at: "hands", say: "A keg a week. Not bad." } },
      { value: "moderate", label: "20 to 40 litres", patch: { carFuelPerWeek: "moderate" }, act: { pose: "strain", prop: "keg", at: "hands", size: 1.2, say: "It’s thirsty, this one." } },
      { value: "heavy", label: "Over 40 litres", patch: { carFuelPerWeek: "heavy" }, act: { pose: "strain", prop: "keg", at: "hands", size: 1.45, say: "Is it a car or a camel?" } },
    ], selected: (a) => a.transport?.carFuelPerWeek ?? undefined,
  }),
  q({
    id: "car-share", place: "road", category: "transport", title: "Who’s usually in the car with you?", act: { pose: "car" }, when: (a) => a.transport?.mainMode === "own-car",
    options: () => [
      { value: "alone", label: "Just me", patch: { carShare: "alone" }, act: { pose: "car", fx: "drive", say: "Me, the radio and the traffic." } },
      { value: "two", label: "One other person", patch: { carShare: "two" }, act: { pose: "cartwo", fx: "drive", say: "Good. Somebody to gist with." } },
      { value: "full", label: "The car is full", patch: { carShare: "full" }, act: { pose: "carfull", fx: "drive", say: "Squeeze in, everybody!" } },
    ], selected: (a) => a.transport?.carShare,
  }),
  q({
    id: "distance", place: "road", category: "transport", title: "How far do you go on a normal day?", hint: "Going and coming back.", act: { pose: "think" }, when: (a) => !!a.transport?.mainMode && !["own-car", "walk"].includes(a.transport.mainMode),
    options: (a) => {
      const pose = ({ "ride-hail": "taxi", "danfo-brt": "danfo", keke: "keke", okada: "okada" } as const)[a.transport?.mainMode as "keke"] ?? "danfo";
      return [
        { value: "short", label: "Around my area", note: "Under 10 km", patch: { dailyDistance: "short" }, act: { pose, fx: "drive", say: "We’ve reached already!" } },
        { value: "medium", label: "Across town", note: "10 to 30 km", patch: { dailyDistance: "medium" }, act: { pose, fx: "drive", say: "Enough time for one good playlist." } },
        { value: "long", label: "Very far", note: "Over 30 km, like Ikorodu to VI", patch: { dailyDistance: "long" }, act: { pose: "sleep", say: "Wake me up when we get there…" } },
      ];
    }, selected: (a) => a.transport?.dailyDistance,
  }),
  q({
    id: "interstate", place: "road", category: "transport", title: "How often do you travel to another state by road?", hint: (a) => (a.transport?.mainMode === "own-car" ? "Only buses and shared cars. Your own car’s petrol is already counted." : undefined), act: { pose: "bus" },
    options: () => [
      { value: "never", label: "Rarely or never", patch: { interstateFrequency: "never" }, act: { pose: "thumbs", say: "Home sweet home." } },
      { value: "sometimes", label: "Once or twice a month", patch: { interstateFrequency: "sometimes" }, act: { pose: "bus", fx: "drive", say: "Window seat is mine!" } },
      { value: "often", label: "Most weeks", patch: { interstateFrequency: "often" }, act: { pose: "traveller", say: "My bag never gets unpacked." } },
    ], selected: (a) => a.transport?.interstateFrequency,
  }),
  q({
    id: "flights", place: "road", category: "transport", title: "How many times did you fly in the last year?", hint: "Going and coming back counts as one.", act: { pose: "plane", fx: "fly" },
    options: () => [
      { value: "none", label: "I didn’t fly", patch: { flightsPerYear: "none", flightDestination: undefined }, act: { pose: "ready", say: "Feet on the ground. I like it here." } },
      { value: "one", label: "Once", patch: { flightsPerYear: "one" }, act: { pose: "plane", fx: "fly", say: "Wheeeee!" } },
      { value: "two", label: "Twice", patch: { flightsPerYear: "two" }, act: { pose: "plane", fx: "fly", say: "There and back, there and back." } },
      { value: "several", label: "Three times or more", patch: { flightsPerYear: "several" }, act: { pose: "plane", fx: "fly", say: "The pilot knows you by name!" } },
    ], selected: (a) => a.transport?.flightsPerYear,
  }),
  q({
    id: "flight-where", place: "road", category: "transport", title: "Where did you mostly fly?", act: { pose: "plane", fx: "fly" }, when: (a) => !!a.transport?.flightsPerYear && a.transport.flightsPerYear !== "none",
    options: () => [
      { value: "nigeria", label: "Within Nigeria", patch: { flightDestination: "nigeria" }, act: { pose: "plane", fx: "fly", say: "Up and down before the drink arrives." } },
      { value: "africa", label: "Within Africa", patch: { flightDestination: "africa" }, act: { pose: "plane", fx: "fly", say: "Accra? Nairobi? Take me next time." } },
      { value: "beyond", label: "Further than that", note: "Europe, Asia, America", patch: { flightDestination: "beyond" }, act: { pose: "cold", say: "Nobody told me about this cold!" } },
    ], selected: (a) => a.transport?.flightDestination,
  }),
  {
    kind: "beat", id: "beat-transport", place: "road", category: "transport", next: "Now, to the market", unit: "of carbon a year from getting around",
    big: (s) => formatKg(categoryKg(s, "transport")),
    text: (s) => {
      const t = s.answers.transport, m = t?.mainMode;
      if (topSource(s, "transport") === "flights") return t?.flightDestination === "beyond" ? "Most of this is from flying. One long return flight can outweigh months of daily trips." : "Most of this is from flying. Your daily trips are the smaller part.";
      if (m === "own-car") return t?.carShare === "alone" ? "Every litre of petrol becomes about 2.3 kg of carbon dioxide. When you drive alone, all of it is yours." : "Every litre of petrol becomes about 2.3 kg of carbon dioxide. Sharing the car means you each carry less.";
      if (m === "danfo-brt") return "Sharing works. In a full danfo, your part of each trip is a small fraction of a private car’s.";
      if (m === "walk") return "Your daily movement is as clean as it gets. This comes from your longer trips.";
      if (m === "ride-hail") return "This counts your trips, and the empty drive to come and pick you up.";
      return "You go far on very little fuel. Keke and okada put out much less per person than a car.";
    },
  },

  q({
    id: "meat", place: "market", category: "food", title: "How often do you eat beef or goat?", act: { pose: "eat" },
    options: () => [
      { value: "rarely", label: "Once a month or less", patch: { redMeatFrequency: "rarely" }, act: { pose: "thumbs", prop: "beans", say: "Beans and dodo. You have taste." } },
      { value: "few-week", label: "A few times a week", patch: { redMeatFrequency: "few-week" }, act: { pose: "eat", say: "Leave one piece for me!" } },
      { value: "most-days", label: "Most days", patch: { redMeatFrequency: "most-days" }, act: { pose: "delight", prop: "beef", size: 1.25, say: "No meat, no meal. I hear you." } },
    ], selected: (a) => a.food?.redMeatFrequency,
  }),
  q({
    id: "origin", place: "market", category: "food", title: "Where does most of your food come from?", act: { pose: "basket" },
    options: () => [
      { value: "mostly-local", label: "The local market", patch: { foodOrigin: "mostly-local" }, act: { pose: "basket", say: "Fresh! Still has soil on it." } },
      { value: "mixed", label: "A bit of both", patch: { foodOrigin: "mixed" }, act: { pose: "basket", prop: "shopbag", size: 0.8, say: "Yam here, cereal there." } },
      { value: "mostly-imported", label: "Supermarket, mostly imported", patch: { foodOrigin: "mostly-imported" }, act: { pose: "present", prop: "globe", say: "This apple has travelled more than me." } },
    ], selected: (a) => a.food?.foodOrigin,
  }),
  q({
    id: "eat-out", place: "market", category: "food", title: "How often do you eat out or order in?", act: { pose: "think" },
    options: (a) => [
      { value: "rarely", label: "Rarely, I cook", patch: { eatingOutFrequency: "rarely" }, act: { pose: "stir", prop: FUELS.find((f) => f.value === a.cooking?.mainFuel)?.art ?? "gas", fx: "steam", say: "Chef! What time is dinner?" } },
      { value: "sometimes", label: "Once or twice a week", patch: { eatingOutFrequency: "sometimes" }, act: { pose: "present", prop: "takeaway", size: 0.8, say: "A small treat. You’ve earned it." } },
      { value: "often", label: "Most days", patch: { eatingOutFrequency: "often" }, act: { pose: "strain", prop: "takeaway", at: "hands", size: 1.3, say: "The rider and I are now best friends." } },
    ], selected: (a) => a.food?.eatingOutFrequency,
  }),
  q({
    id: "clothes", place: "market", category: "goods", title: "Where do your clothes mostly come from?", act: { pose: "ready" },
    options: () => [
      { value: "mostly-secondhand", label: "Okrika or passed down", patch: { clothingSource: "mostly-secondhand" }, act: { pose: "thrift", say: "One of one. Nobody else has this shirt!" } },
      { value: "mix", label: "A mix", patch: { clothingSource: "mix" }, act: { pose: "thumbs", prop: "clothes", say: "Something old, something new." } },
      { value: "mostly-new", label: "Mostly brand new", patch: { clothingSource: "mostly-new" }, act: { pose: "shopper", say: "Fresh from the shop. No pictures, please." } },
    ], selected: (a) => a.goods?.clothingSource,
  }),
  q({
    id: "devices", place: "market", category: "goods", title: "How many new gadgets did you get this year?", hint: "Phones, TVs, laptops, fridges.", act: { pose: "selfie" },
    options: () => [
      { value: "none", label: "None", patch: { electronicsPerYear: "none" }, act: { pose: "proud", say: "If it works, it works!" } },
      { value: "one-two", label: "One or two", patch: { electronicsPerYear: "one-two" }, act: { pose: "selfie", say: "New camera. Say cheese!" } },
      { value: "several", label: "Three or more", patch: { electronicsPerYear: "several" }, act: { pose: "shock", say: "Where are we going to plug all these?" } },
    ], selected: (a) => a.goods?.electronicsPerYear,
  }),
  {
    kind: "beat", id: "beat-food", place: "market", category: "food", next: "Let’s go home", unit: "of carbon a year from what you eat",
    big: (s) => formatKg(categoryKg(s, "food")),
    text: (s) => {
      const m = s.answers.food?.redMeatFrequency;
      return m === "rarely" ? "Going easy on beef and goat keeps this low. What’s left is mostly staples, oil and vegetables." : m === "few-week" ? "Beef and goat make up about a third of this, even a few times a week. Fish, chicken, eggs and beans carry far less." : "Beef and goat make up nearly half of this. Fish, chicken, eggs and beans carry far less.";
    },
  },

  q({
    id: "grid", place: "power", category: "power", title: "Night already. How many hours does NEPA give you light in a day?", act: { pose: "lantern" },
    options: () => [
      { value: "almost-none", label: "Almost none", note: "0 to 2 hours", patch: { gridHoursPerDay: "almost-none" }, act: { pose: "lantern", say: "It’s fine. I’m not scared. Are you scared?" } },
      { value: "a-few", label: "A few hours", note: "2 to 5 hours", patch: { gridHoursPerDay: "a-few" }, act: { pose: "shock", say: "Quick! Charge everything!" } },
      { value: "half-day", label: "Half the day", note: "6 to 10 hours", patch: { gridHoursPerDay: "half-day" }, act: { pose: "bulb", fx: "glow", say: "Up NEPA!" } },
      { value: "most-day", label: "Most of the day", note: "Over 10 hours", patch: { gridHoursPerDay: "most-day" }, act: { pose: "bulb", fx: "glow", say: "Up NEPA! And it’s staying!" } },
    ], selected: (a) => a.power?.gridHoursPerDay,
  }),
  q({
    id: "cooling", place: "power", category: "power", title: "Phew. How do you keep cool at home?", act: { pose: "hot" },
    options: () => [
      { value: "fans", label: "Fans or open windows", patch: { cooling: "fans" }, act: { pose: "breeze", say: "Ahhh. Don’t let it rotate." } },
      { value: "one-ac", label: "One AC", patch: { cooling: "one-ac" }, act: { pose: "delight", prop: "ac", at: "sky", say: "Everybody, into this one room!" } },
      { value: "several-ac", label: "Two ACs or more", patch: { cooling: "several-ac" }, act: { pose: "cold", prop: "ac", at: "sky", say: "It’s j-j-just perfect." } },
    ], selected: (a) => a.power?.cooling,
  }),
  q({
    id: "gen", place: "power", category: "power", title: "Ah, they’ve taken light! Which generator do you put on?", act: { pose: "shock" },
    options: () => [
      { value: "none", label: "I don’t have one", patch: { hasGenerator: false, generatorType: "none", generatorFuelPerWeek: undefined }, act: { pose: "sleep", say: "So peaceful. Good night…" } },
      { value: "small-petrol", label: "I pass my neighbour", note: "Small petrol", patch: { hasGenerator: true, generatorType: "small-petrol" }, act: { pose: "noise", prop: "gen1", size: 0.8, fx: "smoke", say: "WHAT? I CAN’T HEAR YOU!" } },
      { value: "mid-petrol", label: "Midsize petrol", patch: { hasGenerator: true, generatorType: "mid-petrol" }, act: { pose: "noise", prop: "gen2", fx: "smoke", say: "MY WHOLE BODY IS SHAKING!" } },
      { value: "large-diesel", label: "Big diesel", patch: { hasGenerator: true, generatorType: "large-diesel" }, act: { pose: "noise", prop: "gen3", size: 1.2, fx: "smoke", say: "IS THAT A GEN OR A LORRY?" } },
    ], selected: (a) => a.power?.generatorType,
  }),
  q({
    id: "gen-fuel", place: "power", category: "power", title: (a) => `How much ${a.power?.generatorType === "large-diesel" ? "diesel" : "petrol"} does your generator use in a week?`, act: { pose: "worry" }, when: (a) => !!a.power?.hasGenerator,
    options: () => [
      { value: "little", label: "Under 5 litres", patch: { generatorFuelPerWeek: "little" }, act: { pose: "lift", prop: "bottle", at: "hands", size: 0.8, say: "Only when you really need it." } },
      { value: "a-few", label: "5 to 15 litres", patch: { generatorFuelPerWeek: "a-few" }, act: { pose: "lift", prop: "keg", at: "hands", size: 0.8, say: "A small keg. I can manage." } },
      { value: "jerry-can", label: "15 to 40 litres", patch: { generatorFuelPerWeek: "jerry-can" }, act: { pose: "lift", prop: "keg", at: "hands", say: "To the filling station, again." } },
      { value: "two-cans", label: "40 to 80 litres", patch: { generatorFuelPerWeek: "two-cans" }, act: { pose: "strain", prop: "keg", at: "hands", size: 1.3, say: "My back! My back!" } },
      { value: "drum", label: "Over 80 litres", patch: { generatorFuelPerWeek: "drum" }, act: { pose: "strain", prop: "drum", at: "hands", size: 1.2, say: "Can I… put this down… now?" } },
    ], selected: (a) => a.power?.generatorFuelPerWeek,
  }),
  q({
    id: "solar", place: "power", category: "power", title: "Do you have solar panels or an inverter?", act: { pose: "present", prop: "panel" },
    options: () => [
      { value: "0", label: "Not yet", patch: { hasSolarOrInverter: false, solarCoveragePercent: 0 }, act: { pose: "ready", say: "No problem. Let me keep that idea here." } },
      { value: "inverter", label: "Inverter only", note: "Charges from NEPA", patch: { hasSolarOrInverter: true, solarCoveragePercent: 0 }, act: { pose: "thumbs", prop: "bulb", size: 0.75, say: "Light goes, and nobody even notices." } },
      { value: "25", label: "Solar for fans and lights", patch: { hasSolarOrInverter: true, solarCoveragePercent: 25 }, act: { pose: "thumbs", prop: "panel", size: 0.75, say: "Small panel, big relief." } },
      { value: "50", label: "Solar for half the house", patch: { hasSolarOrInverter: true, solarCoveragePercent: 50 }, act: { pose: "proud", prop: "panel", say: "The sun works for you now. Good hire." } },
      { value: "75", label: "Solar for almost everything", patch: { hasSolarOrInverter: true, solarCoveragePercent: 75 }, act: { pose: "sunbathe", say: "Free light from the sky. I’m relaxing." } },
    ], selected: (a) => (a.power?.hasSolarOrInverter && !a.power.solarCoveragePercent ? "inverter" : a.power?.solarCoveragePercent?.toString()),
  }),
  q({
    id: "rubbish", place: "power", category: "waste", title: "Last one! Where does your rubbish go?", act: { pose: "binbag" },
    options: () => [
      { value: "collected", label: "A truck collects it", patch: { disposalMethod: "collected" }, act: { pose: "binbag", say: "Bye-bye, bag." } },
      { value: "sorted", label: "We sort or compost it", patch: { disposalMethod: "sorted" }, act: { pose: "bins", say: "Plastic here, peels there. Beautiful." } },
      { value: "dumped", label: "A heap or gutter nearby", patch: { disposalMethod: "dumped" }, act: { pose: "stink", say: "Can you smell that? I can smell that." } },
      { value: "burned", label: "We burn it", patch: { disposalMethod: "burned" }, act: { pose: "cough", fx: "smoke", say: "Cough! Plastic smoke is the worst one." } },
    ], selected: (a) => a.waste?.disposalMethod,
  }),
  {
    kind: "beat", id: "beat-power", place: "power", category: "power", next: "One last thing", unit: "of carbon a year from your power",
    big: (s) => formatKg(categoryKg(s, "power")),
    text: (s) => {
      const p = s.answers.power, top = topSource(s, "power");
      if (p?.hasGenerator && top === "grid") return p.cooling !== "fans" ? "The AC is doing more than the generator here, so cooling is the place to start." : "You only lean on the generator a little, so most of this comes from the grid.";
      if (p?.hasGenerator) return p.solarCoveragePercent ? "Your solar already takes some of the load. The generator is what’s left to shrink." : "When light goes, your generator takes over. That’s the biggest part of this.";
      return p?.cooling && p.cooling !== "fans" ? "No generator helps a lot. Cooling is what uses most of your power." : "With no generator running, your nights are quieter and cleaner than most.";
    },
  },

  { kind: "consent", id: "consent", place: "power" },
  { kind: "reading", id: "reading", place: "result" },
  { kind: "reveal", id: "reveal", place: "result" },
  { kind: "means", id: "means", place: "result" },
  { kind: "compare", id: "compare", place: "result" },
  { kind: "good", id: "good", place: "result" },
  { kind: "parts", id: "parts", place: "result" },
  { kind: "ideas", id: "ideas", place: "result" },
  { kind: "finish", id: "finish", place: "result" },
  /* The full list, for people who want more than five. */
  { kind: "actions", id: "actions", place: "result" },
  /* Only reached when someone comes back 30 days after making a promise. */
  { kind: "checkin", id: "checkin", place: "result" },
];

export const visibleSteps = (a: Answers) => STEPS.filter((s) => s.kind !== "question" || !s.when || s.when(a));

/** What he says when he hears where you live. */
export const hello = (state: string) => ({
  Lagos: "Lagos! No wonder you type so fast.", "FCT (Abuja)": "Abuja! Wide roads and a big sky.", Kano: "Kano! The sun really works over there.", Rivers: "Rivers! Save me some bole and fish.",
  Oyo: "Oyo! Amala for two, please.", Enugu: "Enugu! I love a city with hills.", Plateau: "Plateau! Finally, some cool air.", "Cross River": "Cross River! See you at the carnival.", Kaduna: "Kaduna! I’ve always wanted to visit.", Benue: "Benue! The food basket. I’m coming.",
}[state] ?? `${state}! I’ve always wanted to visit.`);
