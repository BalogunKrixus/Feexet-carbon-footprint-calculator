import { Forget, Share } from "@/lib/share";
import { getDb, type Db } from "@/lib/server/db";
import { allow, caller } from "@/lib/server/limit";
import { forgetResponses, saveResponse } from "@/lib/server/responses";

const no = (status: number, error: string) => Response.json({ error }, { status });

async function handle(req: Request, work: (db: Db, body: unknown) => Promise<Response>) {
  try {
    const text = await req.text();
    if (text.length > 20_000) return no(413, "Too large");
    let body: unknown;
    try { body = JSON.parse(text); } catch { return no(400, "Not valid JSON"); }
    const db = await getDb();
    if (!db) return no(503, "Sharing is not switched on yet");
    if (!(await allow(db, "share", caller(req.headers), 600, 60))) return no(429, "Too many requests");
    return await work(db, body);
  } catch (e) { console.error("responses", e); return no(500, "Something went wrong"); }
}

/** Save or update what one person agreed to share. */
export const PUT = (req: Request) => handle(req, async (db, body) => {
  const d = Share.safeParse(body);
  // The names of the fields only, never what was typed, so a lost answer can be traced.
  if (!d.success) { console.warn("share refused", d.error.issues.map((i) => i.path.join(".")).slice(0, 8).join(", ")); return no(400, "Those answers are not complete"); }
  await saveResponse(db, d.data);
  return Response.json({ ok: true });
});

/** Delete it. Only the device that shared it holds the key. */
export const DELETE = (req: Request) => handle(req, async (db, body) => {
  const d = Forget.safeParse(body);
  if (!d.success) return no(400, "No key given");
  return Response.json({ deleted: await forgetResponses(db, d.data.keys) });
});
