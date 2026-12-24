/**
 * npm run db -- migrate                               create or update the tables
 * npm run db -- staff you@example.com "Your Name" admin   add someone, or give them a new password (admin, analyst or partner)
 * npm run db -- remove you@example.com                stop someone signing in
 * npm run db -- demo                                  fill the local database with made-up people
 * Uses DATABASE_URL if it is set, otherwise the local copy in .data. Stop `npm run dev` first when using the local copy.
 */
import { randomUUID } from "node:crypto";
import { CONSENT_VERSION, AGES, AREAS, MILESTONES } from "@/config/sharing";
import { ACTIONS } from "@/content/actions";
import { Share } from "@/lib/share";
import { hashPassword, newToken } from "@/lib/server/crypto";
import { migrate, openForScript, type Db } from "@/lib/server/db";
import { saveResponse } from "@/lib/server/responses";

const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)];
async function demo(db: Db) {
  if (process.env.DATABASE_URL && !["127.0.0.1", "localhost"].includes(new URL(process.env.DATABASE_URL).hostname)) throw new Error("Made-up people only go in the local database. Unset DATABASE_URL first.");
  for (let i = 0; i < 600; i++) {
    const village = Math.random() < 0.3, main = village ? pick(["firewood", "firewood", "charcoal", "gas-lpg"]) : pick(["gas-lpg", "gas-lpg", "gas-lpg", "kerosene", "charcoal"]), gen = Math.random() < 0.55, cover = pick([0, 0, 0, 0, 25, 50, 75]), mode = pick(["danfo-brt", "danfo-brt", "keke", "okada", "own-car", "ride-hail", "walk"]), fl = pick(["none", "none", "none", "one", "several"]);
    await saveResponse(db, Share.parse({
      key: newToken(24), consent: CONSENT_VERSION, source: "demo", about: { area: village ? "village" : pick(AREAS.slice(0, 2)), age: pick(AGES), gender: pick(["female", "male"]) },
      profile: { firstName: pick(["Ada", "Tunde", "Zainab", "Emeka", "Ngozi", "Bola", "Musa", "Adéṣọlá", "Chidi", "Halima", "Efe", "Segun"]), state: pick(["Lagos", "Lagos", "Lagos", "FCT (Abuja)", "FCT (Abuja)", "Rivers", "Oyo", "Kano", "Kaduna", "Ogun", "Enugu", "Benue", "Edo"]), householdSize: 1 + Math.floor(Math.random() * 8), homeType: pick(["room", "flat", "bungalow", "duplex"]) },
      answers: {
        cooking: { mainFuel: main, secondaryFuels: Math.random() < 0.25 && main !== "charcoal" ? ["charcoal"] : [], refillFrequency: pick(["rarely", "monthly", "fortnightly"]), refillSize: pick(["small", "medium"]) },
        transport: { mainMode: mode, carFuelPerWeek: mode === "own-car" ? pick(["some", "moderate"]) : null, carShare: "alone", dailyDistance: pick(["short", "medium", "long"]), interstateFrequency: pick(["never", "never", "sometimes"]), flightsPerYear: fl, flightDestination: fl === "none" ? undefined : "nigeria" },
        food: { redMeatFrequency: pick(["rarely", "few-week", "most-days"]), foodOrigin: pick(["mostly-local", "mixed"]), eatingOutFrequency: pick(["rarely", "sometimes"]) }, goods: { clothingSource: pick(["mostly-new", "mix", "mostly-secondhand"]), electronicsPerYear: pick(["none", "one-two"]) },
        power: { gridHoursPerDay: village ? pick(["almost-none", "a-few"]) : pick(["a-few", "half-day", "most-day"]), hasGenerator: gen, generatorType: gen ? pick(["small-petrol", "mid-petrol"]) : "none", generatorFuelPerWeek: gen ? pick(["little", "a-few", "jerry-can"]) : undefined, hasSolarOrInverter: cover > 0, solarCoveragePercent: cover, cooling: pick(["fans", "fans", "one-ac"]) },
        waste: { disposalMethod: village ? pick(["burned", "dumped"]) : pick(["collected", "collected", "dumped", "burned", "sorted"]) },
      },
      contact: Math.random() < 0.3 ? `made-up-${i}@example.com` : undefined, promises: ACTIONS.filter(() => Math.random() < 0.06).map((a) => a.id), checkIn: Math.random() < 0.3 ? Object.fromEntries(ACTIONS.map((a) => [a.id, pick(["yes", "partly", "no"])])) : undefined,
    }));
  }
  // Spread them over six months, with more lately, so the period filter and the charts have something to show.
  await db.query("update responses set created_at = now() - make_interval(hours => (power(random(), 2) * 4300)::int) where source = 'demo'");
  for (let i = 0; i < 1500; i++) await db.query("insert into visits (id, started_at, furthest, source) values ($1, now() - make_interval(hours => $2::int), $3, $4)", [randomUUID(), Math.floor(Math.random() * 700), Math.random() < 0.5 ? MILESTONES.length - 1 : Math.floor(Math.random() * MILESTONES.length), pick([null, "whatsapp", "instagram"])]);
  console.log("Added 600 made-up people and 1,500 made-up visits.");
}

const [cmd, email, name, role] = process.argv.slice(2);
const db = await openForScript();
try {
  if (cmd === "migrate") { const ran = await migrate(db); console.log(ran.length ? `Ran ${ran.join(", ")}` : "Already up to date."); }
  else if (cmd === "staff") {
    if (!email?.includes("@") || !name || !["admin", "analyst", "partner"].includes(role)) throw new Error("Use: npm run db -- staff you@example.com \"Your Name\" admin|analyst|partner");
    const password = newToken(15), [s] = await db.query<{ id: string }>("insert into staff (email, name, role, password_hash) values ($1, $2, $3, $4) on conflict (email) do update set name = excluded.name, role = excluded.role, password_hash = excluded.password_hash, active = true returning id", [email.trim().toLowerCase(), name, role, await hashPassword(password)]);
    await db.query("delete from sessions where staff_id = $1", [s.id]);
    console.log(`${email} can sign in as ${role}. Password, shown once: ${password}`);
  } else if (cmd === "remove") { const gone = await db.query("update staff set active = false where email = $1 returning id", [email?.trim().toLowerCase() ?? ""]); console.log(gone.length ? `${email} can no longer sign in.` : "No one has that email."); }
  else if (cmd === "demo") await demo(db);
  else console.log("Use: migrate, staff, remove or demo");
} catch (e) { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; }
finally { await db.close(); }
