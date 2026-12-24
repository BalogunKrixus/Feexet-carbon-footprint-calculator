import { audit, currentStaff } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { contactsCsv, peopleCsv, promisesCsv, readFilter, responsesCsv, statesCsv } from "@/lib/server/insights";
import { promiseTitle } from "@/lib/server/titles";

const ADMIN_ONLY = ["people", "contacts", "responses"];

export async function GET(req: Request) {
  const staff = await currentStaff(), db = await getDb();
  if (!staff || !db) return new Response("Please sign in", { status: 401 });
  const q = new URL(req.url).searchParams, f = readFilter(Object.fromEntries(q)), kind = q.get("kind") ?? "states", admin = staff.role === "admin";
  if (ADMIN_ONLY.includes(kind) && !admin) return new Response("Only admins can download this", { status: 403 });
  const name = new Map([["people", "people"], ["contacts", "contacts"], ["responses", "answers"], ["promises", "promises"], ["states", "by-state"]]).get(kind);
  if (!name) return new Response("No such download", { status: 404 });
  const body = kind === "people" ? await peopleCsv(db, f) : kind === "contacts" ? await contactsCsv(db, f) : kind === "responses" ? await responsesCsv(db, f) : kind === "promises" ? await promisesCsv(db, f, admin, promiseTitle) : await statesCsv(db, f, admin);
  await audit(db, staff.id, `downloaded ${name}`, JSON.stringify(f));
  return new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="greenprint-${name}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "private, no-store" } });
}
