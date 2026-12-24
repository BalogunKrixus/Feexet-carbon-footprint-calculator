/** What the app may send, and nothing else. The browser builds it and the server checks it. */
import { z } from "zod";
import { NIGERIAN_STATES } from "@/config/questions";
import { tidyContact } from "@/lib/contact";
import { AGES, AREAS, CONSENT_VERSION, GENDERS, MILESTONES } from "@/config/sharing";

const fuel = z.enum(["gas-lpg", "kerosene", "charcoal", "firewood", "electric"]);
const source = z.string().regex(/^[\w.-]{1,40}$/).optional();
/** Letters, numbers and the punctuation names use. Anything else is dropped rather than refused, so an odd name never loses the answers. */
const firstName = z.string().max(200).transform((s) => s.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}'’ .-]/gu, "").replace(/^[^\p{L}]+/u, "").replace(/\s+/g, " ").slice(0, 40).trim() || null).nullish();
const key = z.string().min(32).max(64).regex(/^[\w-]+$/);

export const Share = z.object({
  key, consent: z.literal(CONSENT_VERSION), source,
  contact: z.string().max(200).transform(tidyContact).nullish(),
  about: z.object({ area: z.enum(AREAS).optional(), age: z.enum(AGES).optional(), gender: z.enum(GENDERS).optional() }),
  profile: z.object({ firstName, state: z.enum(NIGERIAN_STATES as [string, ...string[]]), householdSize: z.int().min(1).max(12), homeType: z.enum(["room", "flat", "bungalow", "duplex"]) }),
  answers: z.object({
    cooking: z.object({
      mainFuel: fuel, secondaryFuels: z.array(fuel).max(4),
      refillFrequency: z.enum(["rarely", "monthly", "fortnightly", "weekly"]).optional(), refillSize: z.enum(["small", "medium", "large"]).optional(),
    }).refine((c) => c.mainFuel === "electric" || (c.refillFrequency && c.refillSize), "refill missing"),
    transport: z.object({
      mainMode: z.enum(["own-car", "ride-hail", "danfo-brt", "keke", "okada", "walk"]),
      carFuelPerWeek: z.enum(["light", "some", "moderate", "heavy"]).nullish(), carShare: z.enum(["alone", "two", "full"]).optional(),
      dailyDistance: z.enum(["short", "medium", "long"]).optional(), interstateFrequency: z.enum(["never", "sometimes", "often"]),
      flightsPerYear: z.enum(["none", "one", "two", "several"]), flightDestination: z.enum(["nigeria", "africa", "beyond"]).optional(),
    }),
    food: z.object({ redMeatFrequency: z.enum(["rarely", "few-week", "most-days"]), foodOrigin: z.enum(["mostly-local", "mixed", "mostly-imported"]), eatingOutFrequency: z.enum(["rarely", "sometimes", "often"]) }),
    goods: z.object({ clothingSource: z.enum(["mostly-new", "mix", "mostly-secondhand"]), electronicsPerYear: z.enum(["none", "one-two", "several"]) }),
    power: z.object({
      gridHoursPerDay: z.enum(["almost-none", "a-few", "half-day", "most-day"]), hasGenerator: z.boolean(),
      generatorType: z.enum(["none", "small-petrol", "mid-petrol", "large-diesel"]), generatorFuelPerWeek: z.enum(["little", "a-few", "jerry-can", "two-cans", "drum"]).optional(),
      hasSolarOrInverter: z.boolean(), solarCoveragePercent: z.union([z.literal(0), z.literal(25), z.literal(50), z.literal(75)]), cooling: z.enum(["fans", "one-ac", "several-ac"]),
    }).refine((p) => p.hasGenerator === (p.generatorType !== "none") && (!p.hasGenerator || !!p.generatorFuelPerWeek), "generator answers disagree"),
    waste: z.object({ disposalMethod: z.enum(["collected", "dumped", "burned", "sorted"]) }),
  }),
  promises: z.array(z.string().max(40)).max(60),
  checkIn: z.record(z.string().max(40), z.enum(["yes", "partly", "no"])).optional(),
});
export const Forget = z.object({ keys: z.array(key).min(1).max(50) });
export const Visit = z.object({ id: z.uuid(), step: z.enum(MILESTONES.map((m) => m[0]) as [string, ...string[]]), returning: z.boolean(), source });
