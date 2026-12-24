import { z } from "zod";
import { NIGERIAN_STATES } from "@/config/questions";
import type { Db } from "./db";

const count = z.int().min(0).max(10_000_000);
/** What CleanSweep sends: totals for a state, a month and a kind of problem. "Unknown" is for reports whose address names no state. */
export const CleanSweepStats = z.object({ rows: z.array(z.object({ state: z.enum(["Unknown", ...NIGERIAN_STATES]), month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/), issueType: z.string().min(1).max(60), reports: count, resolved: count, volunteers: count })).max(50_000) });

/** Replaces our copy of the totals in one step, so a failed sync leaves the old ones in place. */
export async function saveCleanSweep(db: Db, body: unknown): Promise<number> {
  const { rows } = CleanSweepStats.parse(body);
  await db.query(`with fresh as (select * from jsonb_to_recordset($1::text::jsonb) as x(state text, month text, "issueType" text, reports int, resolved int, volunteers int)),
      gone as (delete from cleansweep_stats c where not exists (select 1 from fresh f where f.state = c.state and (f.month || '-01')::date = c.month and f."issueType" = c.issue_type))
    insert into cleansweep_stats (state, month, issue_type, reports, resolved, volunteers)
    select state, (month || '-01')::date, "issueType", sum(reports), sum(resolved), sum(volunteers) from fresh group by 1, 2, 3
    on conflict (state, month, issue_type) do update set reports = excluded.reports, resolved = excluded.resolved, volunteers = excluded.volunteers, synced_at = now()`, [JSON.stringify(rows)]);
  return rows.length;
}

export async function syncCleanSweep(db: Db): Promise<number | null> {
  const url = process.env.CLEANSWEEP_STATS_URL, key = process.env.CLEANSWEEP_STATS_KEY;
  if (!url || !key) return null;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${key}` }, cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`CleanSweep answered ${r.status}`);
  return saveCleanSweep(db, await r.json());
}
