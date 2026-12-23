import { ACTION_LIBRARY, Action } from "@/content/actions";
import type { GreenPrintState, Result } from "@/store/state";

/** Only suggest things this person can actually do. */
function applies(id: string, { power: p, transport: t, cooking: c, food: f }: GreenPrintState["answers"]): boolean {
  const gen = !!p?.hasGenerator;
  const solid = c?.mainFuel === "charcoal" || c?.mainFuel === "firewood";
  switch (id) {
    case "gen-hours-reduce": case "gen-service": case "shift-grid-hours": return gen;
    case "small-inverter": return gen && !p?.hasSolarOrInverter;
    case "reduce-car-trips": case "car-maintenance": return t?.mainMode === "own-car";
    case "danfo-more": return t?.mainMode === "own-car" || t?.mainMode === "ride-hail";
    case "switch-to-gas": return solid || c?.mainFuel === "kerosene";
    case "firewood-gas": return solid;
    case "less-beef": return f?.redMeatFrequency !== "rarely";
    case "local-food": return f?.foodOrigin !== "mostly-local";
    default: return true;
  }
}

export function selectActions(result: Result, answers: GreenPrintState["answers"], seed: number, count = 6): Action[] {
  const { dominantDriver, secondaryDriver } = result;

  const scored = ACTION_LIBRARY.filter((a) => applies(a.id, answers)).map((action) => {
    let score = action.kgSavedPerYear;
    if (action.category === dominantDriver) score += 10000;
    else if (action.category === secondaryDriver) score += 5000;
    // Light rotation offset based on seed
    score += (seed % 100) * (ACTION_LIBRARY.indexOf(action) % 3 === 0 ? 1 : -1);
    return { action, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.action);
}

/**
 * What a set of promises is worth to this person. Library savings are per household, so they are
 * shared across it, and no category can fall by more than 60%.
 */
export function promiseImpact(actions: Action[], result: Result, householdSize: number) {
  let kg = 0, naira = 0;
  for (const cat of result.perCategory) {
    const mine = actions.filter((a) => a.category === cat.category);
    kg += Math.min(mine.reduce((s, a) => s + a.kgSavedPerYear, 0) / householdSize, cat.kgCo2PerYear * 0.6);
    naira += Math.min(mine.reduce((s, a) => s + a.nairaSavedPerYear, 0) / householdSize, cat.nairaPerYear * 0.6);
  }
  return { kg: Math.round(kg), naira: Math.round(naira) };
}
