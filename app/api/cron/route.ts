import { syncCleanSweep } from "@/lib/server/cleansweep";
import { sameSecret } from "@/lib/server/crypto";
import { getDb } from "@/lib/server/db";

/** Once a day: clear what we said we would not keep, and fetch CleanSweep's totals. Vercel sends CRON_SECRET by itself. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !sameSecret(req.headers.get("authorization") ?? "", `Bearer ${secret}`)) return new Response(null, { status: 401 });
  const db = await getDb();
  if (!db) return Response.json({ error: "No database" }, { status: 503 });
  await db.query("delete from rate_hits where at < now() - interval '1 day'");
  await db.query("delete from sessions where expires_at < now()");
  try { return Response.json({ ok: true, cleansweepRows: await syncCleanSweep(db) }); }
  catch (e) { console.error("cleansweep sync", e); return Response.json({ error: "CleanSweep sync failed" }, { status: 502 }); }
}
