import { FACTORS } from "@/config/factors";
import type { GreenPrintState, Line, Result } from "@/store/state";
import { FUEL_LABELS } from "./calculate";

type Input = Pick<GreenPrintState, "profile" | "answers">;
const kgText = (kg: number) => `${Math.round(kg).toLocaleString("en-NG")} kg`;
const biggest = (r: Result): Line | undefined => [...r.lines].sort((a, b) => b.kg - a.kg)[0];
const low = (s: string) => s[0].toLowerCase() + s.slice(1);

/** The one thing worth knowing first, in a sentence. */
export function headline({ profile, answers: a }: Input, r: Result): string {
  const top = biggest(r), share = top ? top.kg / r.kg : 0, n = profile.firstName;
  switch (top?.id) {
    case "gen": return `${n}, your day weighs most after light goes`;
    case "grid": return a.power?.cooling && a.power.cooling !== "fans" ? `${n}, keeping cool is your biggest part` : `${n}, the power at home is your biggest part`;
    case "car": return a.transport?.carShare === "alone" ? `${n}, it’s mostly you, alone in traffic` : `${n}, the road is where yours adds up`;
    case "rides": return `${n}, getting around is your biggest part`;
    case "interstate": return `${n}, the highway is your biggest part`;
    case "flights": return share > 0.45 ? `${n}, a few hours in the air outweigh the rest of your year` : `${n}, flying is your biggest part`;
    case "cook-main": return `${n}, your kitchen fire is the biggest part`;
    case "red-meat": return `${n}, it starts with the meat in the pot`;
    case "other-food": return r.tonnes <= FACTORS.benchmarks.target2030 ? `${n}, you live lightly. Food is most of what’s left` : `${n}, food is your biggest part`;
    case "devices": case "clothes": return `${n}, what you buy is your biggest part`;
    default: return `${n}, here’s what your day leaves behind`;
  }
}

/** Where the total sits, without marking anyone. */
export function meaning(r: Result): string {
  const { nigeria, target2030, world } = FACTORS.benchmarks, t = r.tonnes, B = 0.05;
  if (t <= nigeria + B) return `You’re around or below the average Nigerian, and well inside the ${target2030} tonnes each of us can have by 2030.`;
  if (t <= target2030 + B) return `You’re inside the ${target2030} tonnes each of us can have by 2030 if the world is to stay safe. The ideas ahead help you stay there.`;
  if (t <= world + B) return `To keep the world safe, each of us needs to be near ${target2030} tonnes by 2030. You’re ${(t - target2030).toFixed(1)} away, and we’ll show you where to find it.`;
  return `That’s more than the world average, so your choices carry real weight. A few of them can change this number quickly.`;
}

/** Things they already do that keep their footprint down. */
export function strengths({ profile, answers: { power: p, transport: t, cooking: c, food: f, goods: g, waste: w } }: Input): string[] {
  const out: [number, string][] = [], add = (ok: unknown, rank: number, s: string) => { if (ok) out.push([rank, s]); };
  add(p && !p.hasGenerator, 9, "No generator, so your nights are quiet and clean");
  add(p?.hasSolarOrInverter && (p.solarCoveragePercent ?? 0) >= 50, 10, "The sun already runs much of your home");
  add(p?.hasSolarOrInverter && p.solarCoveragePercent === 25, 6, "Solar already carries your fans and lights");
  add(p?.hasGenerator && p.generatorFuelPerWeek === "little", 4, "You keep the generator for when you need it");
  add(t?.mainMode === "walk", 10, "You move on your own two feet");
  add(t?.mainMode === "danfo-brt", 9, "You share the road in a full bus");
  add(t?.mainMode === "keke" || t?.mainMode === "okada", 6, "You get around on very little fuel");
  add(t?.mainMode === "own-car" && t.carShare === "full", 7, "You fill the seats when you drive");
  add(t?.flightsPerYear === "none", 3, "You stayed on the ground this year");
  add(c?.mainFuel === "gas-lpg" && !c.secondaryFuels?.some((x) => x === "charcoal" || x === "firewood"), 6, "Your kitchen is free of smoke");
  add(c?.mainFuel === "electric", 6, "You cook without burning anything at home");
  add(f?.redMeatFrequency === "rarely", 8, "You go easy on beef and goat");
  add(f?.foodOrigin === "mostly-local", 4, "Your food comes from nearby markets");
  add(g?.clothingSource === "mostly-secondhand", 6, "You give clothes a second life");
  add(g?.electronicsPerYear === "none", 4, "You make your gadgets last");
  add(w?.disposalMethod === "sorted", 8, "You sort your rubbish");
  add(profile.householdSize >= 5, 5, `${profile.householdSize} of you share one home, one kitchen and one light`);
  return out.sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]);
}

/** Why one source is the size it is, from this person's own answers. */
export function explain(line: Line, { profile, answers: a }: Input): string {
  const n = profile.householdSize, shared = n > 1 ? ` This is your share, split between the ${n} of you.` : "";
  const p = a.power, t = a.transport, c = a.cooking, f = a.food;
  switch (line.id) {
    case "gen": {
      const l = FACTORS.bands.generatorLitresPerWeek[p?.generatorFuelPerWeek ?? "little"], d = p?.generatorType === "large-diesel";
      return `About ${l} litres of ${d ? "diesel" : "petrol"} a week. Each litre becomes ${d ? "2.7" : "2.3"} kg of CO₂.${shared}`;
    }
    case "grid": return `${{ fans: "Lights, fans, TV and fridge", "one-ac": "Your AC, plus lights, TV and fridge", "several-ac": "Mostly your ACs" }[p?.cooling ?? "fans"]} for the hours you have light. About 80% of Nigeria’s grid runs on gas.${shared}`;
    case "car": {
      const l = FACTORS.bands.carLitresPerWeek[t?.carFuelPerWeek ?? "moderate"];
      return `About ${l} litres of petrol a week${t?.carShare === "alone" ? ", with only you in the car" : `, shared with the people who ride with you`}.`;
    }
    case "rides": return t?.mainMode === "ride-hail" ? "Counts your trips, and the distance drivers cover empty to reach you." : "Low for the distance you cover, because you share it or ride something light.";
    case "interstate": return `${t?.interstateFrequency === "often" ? "You’re on the highway most weeks" : t?.interstateFrequency === "sometimes" ? "About eighteen return trips a year" : "The odd trip home or for work"}, counted as a seat in a shared bus.`;
    case "flights": return `Counted ${{ nigeria: "as return trips the length of Lagos to Abuja", africa: "as return trips within Africa", beyond: "as return trips the length of Lagos to London or Dubai" }[t?.flightDestination ?? "nigeria"]}. Planes warm the air more because of the height they burn fuel at.`;
    case "cook-main": return c?.mainFuel === "charcoal" ? `Making charcoal wastes most of the wood, so it weighs far more than the bag you buy.${shared}` : c?.mainFuel === "firewood" ? `Counts the trees that don’t grow back, and the methane in the smoke.${shared}` : c?.mainFuel === "electric" ? `A year of cooking for a typical home, on grid power.${shared}` : `From how much ${low(FUEL_LABELS[c?.mainFuel ?? "gas-lpg"])} you buy and how often.${shared}`;
    case "red-meat": return "Cattle and goats give off methane as they digest, and grazing land clears trees.";
    case "other-food": return `Rice, garri, bread, beans, oil, vegetables, fish and chicken. An estimate for a typical Nigerian plate${f?.foodOrigin === "mostly-imported" ? ", a little higher because yours is mostly imported" : ""}.`;
    case "clothes": return "Growing cotton, dyeing, sewing and shipping what you buy new.";
    case "devices": return "Mining and making them. Charging them is tiny by comparison.";
    case "waste": return { collected: "At a big dumpsite, food rots without air and gives off methane.", dumped: "Food rotting in a heap gives off methane, a strong greenhouse gas.", burned: "Burning plastic gives off CO₂, and smoke that harms your lungs.", sorted: "Lower than most, because you keep food and recyclables apart." }[a.waste?.disposalMethod ?? "collected"];
    default: return line.id.startsWith("cook-") ? `Counted as a quarter of the home’s cooking.${shared}` : "";
  }
}

/** A year in something you can picture. Lagos to Abuja and back is about 1,500 km, at 9 litres per 100 km. */
export function picture(kg: number): string {
  const trips = kg / (1500 * 0.09 * FACTORS.emission.petrolPerLitre);
  return trips < 1.5 ? "about one drive from Lagos to Abuja and back" : `driving from Lagos to Abuja and back ${Math.round(trips)} times`;
}
/** How many grown trees take in this much in a year. About 22 kg each, the European Commission's average. */
export const trees = (kg: number) => Math.max(1, Math.round(kg / FACTORS.compare.treeKgPerYear));

/** Against the share each of us can have by 2030. */
export function fairShare(r: Result): string {
  const x = r.kg / 1000 / FACTORS.benchmarks.target2030;
  if (x < 0.95) return `${Math.max(1, Math.round(x * 100))}% of the share each of us can have by 2030`;
  if (x < 1.05) return "just about the share each of us can have by 2030";
  return `${x.toFixed(1)} times the share each of us can have by 2030`;
}
export { kgText };
