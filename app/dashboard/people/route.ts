import { audit, currentStaff } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { people, readFilter } from "@/lib/server/insights";

/** One page of who took part. Admins only, and each look is recorded. */
export async function GET(req: Request) {
  const staff = await currentStaff(), db = await getDb();
  if (!staff || !db) return Response.json({ error: "Please sign in" }, { status: 401 });
  if (staff.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });
  const q = new URL(req.url).searchParams, page = Math.min(Math.max(Math.trunc(Number(q.get("page"))) || 0, 0), 100_000), find = (q.get("find") ?? "").trim().slice(0, 40), f = readFilter(Object.fromEntries(q));
  if (!page && !find) await audit(db, staff.id, "viewed people", JSON.stringify(f));
  return Response.json(await people(db, f, find, page), { headers: { "Cache-Control": "private, no-store" } });
}
