import { MILESTONES } from "@/config/sharing";
import { Visit } from "@/lib/share";
import { getDb } from "@/lib/server/db";
import { allow, caller } from "@/lib/server/limit";

const done = (status: number) => new Response(null, { status });

/** Counts how far a visit got. Nothing here says who it was or what they answered. */
export async function POST(req: Request) {
  try {
    let body: unknown = null;
    try { body = JSON.parse((await req.text()).slice(0, 1000)); } catch { return done(400); }
    const v = Visit.safeParse(body);
    if (!v.success) return done(400);
    const db = await getDb();
    if (!db) return done(204);
    if (!(await allow(db, "visit", caller(req.headers), 6000, 60))) return done(429);
    await db.query(
      "insert into visits (id, furthest, returning_visit, source) values ($1, $2, $3, $4) on conflict (id) do update set furthest = greatest(visits.furthest, excluded.furthest)",
      [v.data.id, MILESTONES.findIndex((m) => m[0] === v.data.step), v.data.returning, v.data.source ?? null]);
    return done(204);
  } catch (e) { console.error("visits", e); return done(500); }
}
