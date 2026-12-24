import { FACTORS } from "@/config/factors";
import type { CategoryId, CategoryResult, GreenPrintState, Line, Result } from "@/store/state";

const { emission: E, bands: B, cooking: C } = FACTORS;

export type Inputs = Pick<GreenPrintState, "profile" | "answers">;

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  power: "Power", transport: "Getting around", cooking: "Cooking", food: "Food", goods: "Shopping", waste: "Rubbish",
};
export const FUEL_LABELS = { "gas-lpg": "Cooking gas", kerosene: "Kerosene", charcoal: "Charcoal", firewood: "Firewood", electric: "Electric cooking" } as const;

const PER_UNIT = { "gas-lpg": E.lpgPerKg, kerosene: E.kerosenePerLitre, charcoal: E.charcoalPerKg, firewood: E.firewoodPerKg, electric: E.gridPerKwh } as const;
type Fuel = keyof typeof PER_UNIT;

/** kg of CO2e a household would cause by doing all its cooking on one fuel for a year. */
export const fullYearCooking = (fuel: Fuel) => C.fullYear[fuel] * PER_UNIT[fuel];

/**
 * Everything the person told us, as separate sources of emissions for one person for one year.
 *
 * Things a home shares (light, generator, cooking) are divided by the people in it.
 * Things a person does (travel, eating, shopping) are not.
 */
export function footprintLines({ profile, answers }: Inputs): Line[] {
  const people = Math.max(1, profile.householdSize || 1), home = profile.homeType ?? "flat";
  const { power: p, transport: t, cooking: c, food: f, goods: g, waste: w } = answers;
  const out: Line[] = [];
  const add = (id: string, category: CategoryId, label: string, kg: number) => { if (kg > 0) out.push({ id, category, label, kg }); };

  if (p?.gridHoursPerDay) {
    const kw = B.homeLoadKw[home] + B.coolingKw[p.cooling ?? "fans"];
    // Panels replace some grid power. A battery with no panels draws a little more of it.
    const solar = !p.hasSolarOrInverter ? 1 : p.solarCoveragePercent ? 1 - B.solarGridOffset[p.solarCoveragePercent] : B.inverterGridExtra;
    add("grid", "power", "Electricity from the grid", (kw * B.gridHours[p.gridHoursPerDay] * 365 * E.gridPerKwh * solar) / people);
  }
  // Fuel is what the person says they buy, so solar and water pumping are already inside it.
  if (p?.hasGenerator && p.generatorType && p.generatorType !== "none" && p.generatorFuelPerWeek) {
    const perLitre = p.generatorType === "large-diesel" ? E.dieselPerLitre : E.petrolPerLitre;
    add("gen", "power", "Your generator", (B.generatorLitresPerWeek[p.generatorFuelPerWeek] * 52 * perLitre) / people);
  }

  if (t?.mainMode === "own-car" && t.carFuelPerWeek) {
    add("car", "transport", "Your car", (B.carLitresPerWeek[t.carFuelPerWeek] * 52 * E.petrolPerLitre) / B.carPeople[t.carShare ?? "alone"]);
  } else if (t?.mainMode && t.mainMode !== "walk" && t.mainMode !== "own-car") {
    const perKm = { "ride-hail": E.ridehailPerKm, "danfo-brt": E.danfoPerKm, keke: E.kekePerKm, okada: E.okadaPerKm }[t.mainMode];
    const label = { "ride-hail": "Bolt, Uber and inDrive", "danfo-brt": "Danfo and BRT", keke: "Keke", okada: "Okada" }[t.mainMode];
    add("rides", "transport", label, B.dailyKm[t.dailyDistance ?? "medium"] * B.travelDaysPerYear * perKm);
  }
  if (t?.interstateFrequency) add("interstate", "transport", "Trips to other states", B.interstateReturnTrips[t.interstateFrequency] * B.interstateReturnKm * E.interstatePerKm);
  if (t?.flightsPerYear) add("flights", "transport", "Flights", B.returnFlights[t.flightsPerYear] * B.returnFlightKm[t.flightDestination ?? "nigeria"] * E.flightPerKm);

  if (c?.mainFuel) {
    const units = c.mainFuel === "electric" ? C.fullYear.electric : c.refillFrequency ? C.refill[c.mainFuel][c.refillSize ?? "medium"] * B.refillsPerYear[c.refillFrequency] : 0;
    add("cook-main", "cooking", FUEL_LABELS[c.mainFuel], (units * PER_UNIT[c.mainFuel]) / people);
    for (const fuel of c.secondaryFuels ?? []) if (fuel !== c.mainFuel) add(`cook-${fuel}`, "cooking", `${FUEL_LABELS[fuel]}, now and then`, (fullYearCooking(fuel) * C.secondShare) / people);
  }

  if (f?.redMeatFrequency) {
    const k = B.foodOrigin[f.foodOrigin ?? "mixed"] * B.eatingOut[f.eatingOutFrequency ?? "rarely"];
    add("red-meat", "food", "Beef and goat", B.redMeatServings[f.redMeatFrequency] * E.redMeatPerServing * k);
    add("other-food", "food", "Everything else you eat", E.otherFoodPerYear * k);
  }

  if (g?.clothingSource) add("clothes", "goods", "New clothes", B.clothesPerYear * B.shareBoughtNew[g.clothingSource] * E.newGarment);
  if (g?.electronicsPerYear) add("devices", "goods", "Phones and electronics", B.devicesPerYear[g.electronicsPerYear] * E.newDevice);
  if (w?.disposalMethod) add("waste", "waste", "Household rubbish", B.wasteKgPerYear * { collected: E.wasteCollected, dumped: E.wasteDumped, burned: E.wasteBurned, sorted: E.wasteSorted }[w.disposalMethod]);
  return out;
}

/** Whole numbers that add up exactly to `total`: round everything down, then hand what is left to the largest remainders. */
export function tally(values: number[], total: number): number[] {
  const out = values.map(Math.floor), order = values.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]);
  for (let left = total - out.reduce((a, b) => a + b, 0), i = 0; left > 0 && order.length; left--, i++) out[order[i % order.length][1]]++;
  return out;
}

export function summarise(exact: Line[]): Result {
  const kg = exact.reduce((s, l) => s + l.kg, 0), by = new Map<CategoryId, number>();
  // What people see is whole kilograms, and every part adds up to the total they are shown.
  const whole = tally(exact.map((l) => l.kg), Math.round(kg)), lines = exact.map((l, i) => ({ ...l, shown: whole[i] }));
  for (const l of lines) by.set(l.category, (by.get(l.category) ?? 0) + l.shown);
  const groups = [...by], shares = tally(groups.map(([, v]) => (v / (Math.round(kg) || 1)) * 100), Math.round(kg) ? 100 : 0);
  const categories: CategoryResult[] = groups.map(([category, v], i) => ({ category, label: CATEGORY_LABELS[category], kg: v, share: shares[i] })).sort((a, b) => b.kg - a.kg);
  const spread = Math.sqrt(lines.reduce((s, l) => s + (l.kg * (FACTORS.uncertainty[l.id] ?? FACTORS.uncertainty.other)) ** 2, 0));
  const t = (x: number) => Math.round(x / 100) / 10;
  return { kg: Math.round(kg), tonnes: t(kg), low: t(kg - spread), high: t(kg + spread), categories, lines };
}

export const calculate = (s: Inputs): Result => summarise(footprintLines(s));

/** Yearly kg for one part of the day, for one person. */
export const categoryKg = (s: Inputs, c: CategoryId) => footprintLines(s).filter((l) => l.category === c).reduce((a, l) => a + l.kg, 0);

/** The largest single source within one part of the day. */
export const topSource = (s: Inputs, c: CategoryId) => footprintLines(s).filter((l) => l.category === c).sort((a, b) => b.kg - a.kg)[0]?.id;
