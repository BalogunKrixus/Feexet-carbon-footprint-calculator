import { audit, currentStaff } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { readFilter, responsesCsv, statesCsv } from "@/lib/server/insights";

export async function GET(req: Request) {
  const staff = await currentStaff(), db = await getDb();
  if (!staff || !db) return new Response("Please sign in", { status: 401 });
  const q = new URL(req.url).searchParams, f = readFilter(Object.fromEntries(q)), people = q.get("kind") === "responses", admin = staff.role === "admin";
  if (people && !admin) return new Response("Only admins can download individual responses", { status: 403 });
  const body = people ? await responsesCsv(db, f) : await statesCsv(db, f, admin), name = people ? "responses" : "by-state";
  await audit(db, staff.id, `downloaded ${name}`, JSON.stringify(f));
  return new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="greenprint-${name}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "private, no-store" } });
}
