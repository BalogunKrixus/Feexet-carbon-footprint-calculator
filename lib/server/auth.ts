import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, type Db } from "./db";
import { checkPassword, hashPassword, newToken, sha256 } from "./crypto";

export type Role = "admin" | "analyst" | "partner";
export interface Staff { id: string; name: string; email: string; role: Role }
const COOKIE = "gp_staff", HOURS = 12;

/** Who is signed in, checked against the database on every request, so removing someone takes effect at once. */
export const currentStaff = cache(async (): Promise<Staff | null> => {
  const token = (await cookies()).get(COOKIE)?.value, db = token ? await getDb() : null;
  if (!token || !db) return null;
  const [s] = await db.query<Staff>("select s.id, s.name, s.email, s.role from sessions x join staff s on s.id = x.staff_id where x.token_hash = $1 and x.expires_at > now() and s.active", [sha256(token)]);
  return s ?? null;
});
export async function requireStaff(): Promise<Staff> { return (await currentStaff()) ?? redirect("/dashboard/login"); }

let decoy: Promise<string> | undefined;
export async function signIn(db: Db, email: string, password: string): Promise<boolean> {
  const [s] = await db.query<{ id: string; password_hash: string }>("select id, password_hash from staff where email = $1 and active", [email]);
  // A wrong email takes as long as a wrong password, so neither can be guessed from the clock.
  const ok = await checkPassword(password, s?.password_hash ?? (await (decoy ??= hashPassword(newToken()))));
  if (!s || !ok) return false;
  const token = newToken();
  await db.query("insert into sessions (token_hash, staff_id, expires_at) values ($1, $2, now() + make_interval(hours => $3::int))", [sha256(token), s.id, HOURS]);
  await audit(db, s.id, "signed in");
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/dashboard", maxAge: HOURS * 3600 });
  return true;
}
export async function signOut(): Promise<void> {
  const jar = await cookies(), token = jar.get(COOKIE)?.value, db = await getDb();
  if (token && db) await db.query("delete from sessions where token_hash = $1", [sha256(token)]);
  jar.set(COOKIE, "", { path: "/dashboard", maxAge: 0 });
}
export const audit = (db: Db, staffId: string, action: string, detail?: string) => db.query("insert into audit_log (staff_id, action, detail) values ($1, $2, $3)", [staffId, action, detail ?? null]);
