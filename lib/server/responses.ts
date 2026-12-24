import type { z } from "zod";
import type { Share } from "@/lib/share";
import type { CategoryId, GreenPrintState } from "@/store/state";
import { FACTORS } from "@/config/factors";
import { calculate } from "@/engine/calculate";
import { adviceFor } from "@/engine/recommend";
import type { Db } from "./db";
import { sha256 } from "./crypto";

/** Save what someone agreed to share. Sending it again updates the same row, so a repeat is never counted twice. */
export async function saveResponse(db: Db, d: z.output<typeof Share>): Promise<void> {
  const { cooking: c, transport: t, food: f, goods: g, power: p, waste: w } = d.answers;
  const input = { profile: { ...d.profile, firstName: "", city: "" }, answers: d.answers as GreenPrintState["answers"] };
  // The footprint is worked out here. A number sent by a browser is never trusted.
  const r = calculate(input), part = (id: CategoryId) => r.categories.find((x) => x.category === id)?.kg ?? 0, B = FACTORS.bands;
  const drives = t.mainMode === "own-car", rides = !drives && t.mainMode !== "walk", stocked = c.mainFuel !== "electric";
  const row: Record<string, unknown> = {
    key_hash: sha256(d.key), consent_version: d.consent, factors_version: FACTORS.version, source: d.source ?? null,
    first_name: d.profile.firstName ?? null, contact: d.contact ?? null, state: d.profile.state, area: d.about.area ?? null, age_range: d.about.age ?? null, gender: d.about.gender ?? null, household_size: d.profile.householdSize, home_type: d.profile.homeType,
    cook_main: c.mainFuel, cook_side: JSON.stringify([...new Set(c.secondaryFuels)]), cook_refill: stocked ? c.refillFrequency : null, cook_size: stocked ? c.refillSize : null,
    // Answers left over from a path the person went back and changed are dropped.
    travel_mode: t.mainMode, car_fuel: drives ? t.carFuelPerWeek ?? null : null, car_share: drives ? t.carShare ?? null : null, daily_distance: rides ? t.dailyDistance ?? null : null,
    interstate: t.interstateFrequency, flights: t.flightsPerYear, flight_to: t.flightsPerYear === "none" ? null : t.flightDestination ?? null,
    meat: f.redMeatFrequency, food_origin: f.foodOrigin, eating_out: f.eatingOutFrequency, clothes: g.clothingSource, devices: g.electronicsPerYear,
    grid_hours: p.gridHoursPerDay, cooling: p.cooling, generator: p.generatorType, generator_fuel: p.hasGenerator ? p.generatorFuelPerWeek : null,
    solar: !p.hasSolarOrInverter ? "none" : p.solarCoveragePercent ? `panels-${p.solarCoveragePercent}` : "inverter-only", waste: w.disposalMethod,
    kg_total: r.kg, kg_power: part("power"), kg_transport: part("transport"), kg_cooking: part("cooking"), kg_food: part("food"), kg_goods: part("goods"), kg_waste: part("waste"),
    solid_fuel: [c.mainFuel, ...c.secondaryFuels].some((x) => x === "charcoal" || x === "firewood"),
    generator_litres: p.hasGenerator && p.generatorFuelPerWeek ? B.generatorLitresPerWeek[p.generatorFuelPerWeek] * 52 : 0,
    car_litres: drives && t.carFuelPerWeek ? B.carLitresPerWeek[t.carFuelPerWeek] * 52 : 0,
    lines: JSON.stringify(r.lines.map((l) => ({ id: l.id, kg: l.shown }))),
  };
  const cols = Object.keys(row), slots = cols.map((x, i) => (x === "cook_side" || x === "lines" ? `$${i + 1}::text::jsonb` : `$${i + 1}`));
  const [{ id }] = await db.query<{ id: string }>(
    `insert into responses (${cols.join(",")}) values (${slots.join(",")})
     on conflict (key_hash) do update set updated_at = now(), ${cols.slice(1).map((x) => `${x} = excluded.${x}`).join(", ")} returning id`, Object.values(row));

  const chosen = adviceFor(input, r).filter((a) => d.promises.includes(a.id));
  await db.query("delete from promises where response_id = $1 and not (action_id = any(string_to_array($2, ',')))", [id, chosen.map((a) => a.id).join(",")]);
  for (const a of chosen) {
    await db.query(
      `insert into promises (response_id, action_id, category, kg_saved, kept, checked_at)
       values ($1, $2, $3, $4, $5::text, case when $5::text is null then null else now() end)
       on conflict (response_id, action_id) do update set kg_saved = excluded.kg_saved, kept = coalesce(excluded.kept, promises.kept),
         checked_at = case when excluded.kept is not null and excluded.kept is distinct from promises.kept then now() else promises.checked_at end`,
      [id, a.id, a.category, Math.round(a.kg), d.checkIn?.[a.id] ?? null]);
  }
}

export async function forgetResponses(db: Db, keys: string[]): Promise<number> {
  let n = 0;
  for (const k of keys) n += (await db.query("delete from responses where key_hash = $1 returning id", [sha256(k)])).length;
  return n;
}
