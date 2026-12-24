import type { Db } from "./db";
import { blurIp } from "./crypto";

/** True while under the limit. Phone networks here put many people behind one address, so public limits are generous. */
export async function allow(db: Db, name: string, who: string, max: number, minutes: number): Promise<boolean> {
  const [r] = await db.query<{ hits: number }>(
    "insert into rate_hits (key, bucket) values ($1, $2) on conflict (key, bucket) do update set hits = rate_hits.hits + 1 returning hits",
    [`${name}:${who}`, Math.floor(Date.now() / (minutes * 60_000))],
  );
  return r.hits <= max;
}
export const caller = (h: Headers) => blurIp(h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown");
