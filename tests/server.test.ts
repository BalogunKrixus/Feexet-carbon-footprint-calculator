/** The database rules, run against a real Postgres held in memory. */
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { CONSENT_VERSION } from "@/config/sharing";
import { calculate } from "@/engine/calculate";
import { tidyContact } from "@/lib/contact";
import { Share } from "@/lib/share";
import { checkPassword, hashPassword } from "@/lib/server/crypto";
import { saveCleanSweep } from "@/lib/server/cleansweep";
import { embeddedDb, migrate, postgresDb } from "@/lib/server/db";
import { byState, cleansweep, contactsCsv, csv, daily, funnel, margin, overall, people, peopleCsv, promises, promisesCsv, readFilter, responsesCsv, split, statesCsv } from "@/lib/server/insights";
import { allow } from "@/lib/server/limit";
import { forgetResponses, saveResponse } from "@/lib/server/responses";

// Set TEST_DATABASE_URL to an EMPTY database to run the same checks over the network driver used in production.
const url = process.env.TEST_DATABASE_URL, db = url ? await postgresDb(url) : await embeddedDb();
if (url) await migrate(db);
after(() => db.close());
const key = (i: number) => `test-key-${String(i).padStart(30, "0")}`;
const body = (i: number, state = "Lagos", over: Record<string, unknown> = {}) => ({
  key: key(i), consent: CONSENT_VERSION, about: { area: "city" }, profile: { state, householdSize: 4, homeType: "flat" }, promises: ["led", "drains", "not-real"],
  answers: {
    cooking: { mainFuel: "firewood", secondaryFuels: [], refillFrequency: "weekly", refillSize: "small" }, transport: { mainMode: "danfo-brt", carFuelPerWeek: "heavy", dailyDistance: "medium", interstateFrequency: "never", flightsPerYear: "none" },
    food: { redMeatFrequency: "few-week", foodOrigin: "mixed", eatingOutFrequency: "rarely" }, goods: { clothingSource: "mix", electronicsPerYear: "none" },
    power: { gridHoursPerDay: "a-few", hasGenerator: true, generatorType: "small-petrol", generatorFuelPerWeek: "a-few", hasSolarOrInverter: true, solarCoveragePercent: 0, cooling: "fans" }, waste: { disposalMethod: "dumped" },
  }, ...over,
});
const save = (b: unknown) => saveResponse(db, Share.parse(b));
const everyone = {};

test("the server works out the footprint itself, and drops stale answers and anything not agreed to", async () => {
  await save({ ...body(1), result: { kg: 1 }, surname: "Obi", profile: { ...body(1).profile, firstName: " =Ada<b>  Ṣadé ", phone: "0800" } });
  const [r] = await db.query("select * from responses"), b = body(1);
  assert.equal(r.kg_total, calculate({ profile: { firstName: "", city: "", ...b.profile }, answers: b.answers } as never).kg);
  assert.equal(r.kg_total, ["power", "transport", "cooking", "food", "goods", "waste"].reduce((a, c) => a + (r[`kg_${c}`] as number), 0));
  assert.equal(r.car_fuel, null); assert.equal(r.solar, "inverter-only"); assert.equal(r.generator_litres, 9 * 52); assert.equal(r.solid_fuel, true);
  assert.equal(r.first_name, "Adab Ṣadé"); assert.doesNotMatch(JSON.stringify(r), /Obi|0800|test-key/);
});
test("sending again updates one row, keeps check-ins, and only stores promises that exist and fit", async () => {
  await save({ ...body(1), checkIn: { led: "yes" } }); await save({ ...body(1), promises: ["led"] });
  assert.equal((await db.query("select 1 from responses")).length, 1);
  const p = await db.query("select action_id, kept from promises"); assert.deepEqual(p, [{ action_id: "led", kept: "yes" }]);
});
test("bad, incomplete or unagreed answers are refused", () => {
  const bad = (x: unknown) => assert.equal(Share.safeParse(x).success, false);
  bad(body(2, "Atlantis")); bad({ ...body(2), consent: "no" }); bad({ ...body(2), key: "short" }); bad({ ...body(2), about: { age: "Below 18" } }); bad({ ...body(2), source: "=cmd()" });
  bad({ ...body(2), answers: { ...body(2).answers, waste: undefined } }); bad({ ...body(2), answers: { ...body(2).answers, power: { ...body(2).answers.power, generatorType: "none" } } });
});
test("groups under 10 are hidden from everyone but admins, in pages and downloads", async () => {
  for (let i = 10; i < 21; i++) await save(body(i, "Kano")); for (let i = 30; i < 44; i++) await save(body(i, "Oyo"));
  const seen = await byState(db, everyone, false), lagos = seen.find((s) => s.state === "Lagos")!, kano = seen.find((s) => s.state === "Kano")!;
  assert.equal(lagos.n, null); assert.equal(lagos.kg, null); assert.equal(lagos.smoky_cooking, null); assert.equal(seen.find((s) => s.state === "Oyo")!.n, 14); assert.equal(seen.find((s) => s.state === "Oyo")!.smoky_cooking, 1);
  // Kano has 11, but showing it would let anyone work out the one person in Lagos from the total.
  assert.equal(kano.n, null); assert.equal(kano.smoky_cooking, null); assert.equal((await overall(db, { state: "Kano" }, false)).n, null); assert.ok((await split(db, "waste", { state: "Kano" }, false)).every((p) => p.n === null)); assert.equal((await overall(db, { state: "Kano" }, true)).n, 11);
  assert.equal((await byState(db, everyone, true)).find((s) => s.state === "Lagos")!.n, 1);
  assert.equal((await overall(db, { state: "Lagos" }, false)).n, null); assert.equal((await overall(db, everyone, false)).n, 26);
  assert.match(await statesCsv(db, everyone, false), /Lagos,hidden,,/); assert.ok((await promises(db, { state: "Lagos" }, false)).every((p) => p.n === null));
  const parts = await split(db, "waste", everyone, false); assert.equal(parts[0].share, 1);
  assert.doesNotMatch(await responsesCsv(db, everyone), /key_hash|[0-9a-f]{64}/);
});
test("the people list never carries answers, and the answers never carry names", async () => {
  await save(body(1, "Lagos", { profile: { ...body(1).profile, firstName: "Ada" } })); await save(body(10, "Kano", { profile: { ...body(10, "Kano").profile, firstName: "!!!" } }));
  const list = await people(db, everyone, "", 0), ada = await people(db, everyone, "aD", 0); assert.equal(list.total, 26); assert.equal(list.rows.length, 26);
  assert.equal(ada.total, 1); assert.deepEqual(Object.keys(ada.rows[0]).sort(), ["contactable", "name", "ref", "shared", "state"]); assert.equal((await people(db, everyone, "%", 0)).total, 0);
  assert.equal((await people(db, { state: "Kano" }, "", 0)).total, 11); assert.equal((await people(db, everyone, "", 1)).rows.length, 0);
  const names = await peopleCsv(db, everyone), answers = await responsesCsv(db, everyone); assert.match(names, /,Ada,Lagos,/); assert.doesNotMatch(names, /firewood|danfo/); assert.doesNotMatch(answers, /Ada|first_name/); assert.ok(!answers.includes(ada.rows[0].ref));
  assert.match(await promisesCsv(db, everyone, false, (id) => `T-${id}`), /T-led,/); assert.match(csv(["a"], [["=1+1"], [-5]]), /'=1\+1\r\n-5/);
});
test("a phone or email is tidied, kept out of the other files, and removed when cleared", async () => {
  for (const x of ["0803 123 4567", "+2348031234567", "234-803-123-4567", "002348031234567", "+234 0803 123 4567"]) assert.equal(tidyContact(x), "+234 803 123 4567");
  assert.equal(tidyContact(" Ada@Example.COM "), "ada@example.com"); assert.equal(tidyContact("+447911123456"), "+447 911 123 456");
  for (const x of ["", "hello", "0803", "12345678901234567890", "+2341234", "a@b", "=cmd()@x.com", "a b@c.com"]) assert.equal(tidyContact(x), null);
  const ada = { profile: { ...body(1).profile, firstName: "Ada" } }; await save(body(1, "Lagos", { ...ada, contact: "08031234567" }));
  assert.match(await contactsCsv(db, everyone), /,Ada,Lagos,\+234 803 123 4567$/); assert.match(await peopleCsv(db, everyone), /,Ada,Lagos,[\d-]+,Yes/);
  for (const f of [await peopleCsv(db, everyone), await responsesCsv(db, everyone), JSON.stringify(await people(db, everyone, "", 0))]) assert.doesNotMatch(f, /803 123/);
  await save(body(1, "Lagos", { ...ada, contact: "nonsense" })); assert.equal((await contactsCsv(db, everyone)).split("\r\n").length, 1);
});
test("a small group never looks certain", () => { assert.ok(margin(1, 12) > 0.1); assert.ok(Math.abs(margin(0.5, 1000) - 0.031) < 0.001); });
test("filters only accept known values", () => {
  assert.deepEqual(readFilter({ state: "x'; drop table responses;--", area: "moon", days: "7" }), { state: undefined, area: undefined, days: undefined });
  assert.deepEqual(readFilter({ state: "Kano", area: "city", days: "30" }), { state: "Kano", area: "city", days: 30 });
});
test("deleting needs the right key and takes the promises too", async () => {
  assert.equal(await forgetResponses(db, [key(999)]), 0); assert.equal(await forgetResponses(db, [key(1)]), 1);
  assert.equal((await db.query("select 1 from promises p left join responses r on r.id = p.response_id where r.id is null")).length, 0);
});
test("the drop-off chart counts each visit at every step it passed", async () => {
  for (const [i, n] of [[0, 3], [6, 2]]) for (let k = 0; k < n; k++) await db.query("insert into visits (id, furthest) values (gen_random_uuid(), $1)", [i]);
  const f = await funnel(db); assert.equal(f[0].n, 5); assert.equal(f[6].n, 2); assert.equal(f[7].n, 0);
  const d = await daily(db); assert.equal(d.length, 30); assert.equal(d[29].visits, 5);
});
test("CleanSweep totals are replaced, not added up twice, and bad data changes nothing", async () => {
  const row = { state: "Kano", month: "2026-11", issueType: "Illegal Dumping", reports: 5, resolved: 2, volunteers: 9 };
  await saveCleanSweep(db, { rows: [row, { ...row, state: "Lagos" }] }); await saveCleanSweep(db, { rows: [{ ...row, reports: 6 }] });
  await assert.rejects(saveCleanSweep(db, { rows: [{ ...row, state: "Nowhere" }] }));
  assert.deepEqual(await cleansweep(db), [{ state: "Kano", reports: 6, resolved: 2, volunteers: 9 }]);
});
test("limits, passwords, downloads and repeat migrations", async () => {
  assert.equal(await allow(db, "t", "a", 2, 60), true); await allow(db, "t", "a", 2, 60); assert.equal(await allow(db, "t", "a", 2, 60), false); assert.equal(await allow(db, "t", "b", 2, 60), true);
  const h = await hashPassword("correct horse"); assert.equal(await checkPassword("correct horse", h), true); assert.equal(await checkPassword("wrong", h), false);
  assert.match(csv(["a"], [['say "hi", ok']]), /"say ""hi"", ok"/); assert.deepEqual(await migrate(db), []);
});
