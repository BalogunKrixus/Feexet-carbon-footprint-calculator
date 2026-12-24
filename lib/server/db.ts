/** The one way to reach the database. Postgres when DATABASE_URL is set; a copy inside this folder while developing. */
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";

export type Row = Record<string, unknown>;
export interface Db {
  query<T = Row>(text: string, params?: unknown[]): Promise<T[]>;
  /** Several statements at once, with no parameters. Migrations only. */
  exec(text: string): Promise<void>;
  close(): Promise<void>;
}

const localDir = () => path.join(process.cwd(), ".data", "greenprint");

export async function postgresDb(url: string): Promise<Db> {
  const { default: postgres } = await import("postgres");
  // Prepared statements are off so it also works behind connection poolers such as Neon's and Supabase's.
  const sql = postgres(url, { prepare: false, max: 5, idle_timeout: 20, connect_timeout: 10, onnotice: () => {} });
  return {
    query: async <T,>(text: string, params: unknown[] = []) => [...(await sql.unsafe(text, params as never[]))] as T[],
    exec: async (text) => { await sql.unsafe(text); },
    close: () => sql.end(),
  };
}

/** No `dir` keeps everything in memory, for tests. */
export async function embeddedDb(dir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  if (dir) await mkdir(dir, { recursive: true });
  const pg = new PGlite(dir);
  const db: Db = {
    query: async <T,>(text: string, params: unknown[] = []) => (await pg.query<T>(text, params)).rows,
    exec: async (text) => { await pg.exec(text); },
    close: () => pg.close(),
  };
  await migrate(db);
  return db;
}

/** Runs each new file in db/migrations once, in order. A file that fails leaves nothing behind. */
export async function migrate(db: Db): Promise<string[]> {
  await db.exec("create table if not exists migrations (name text primary key, at timestamptz not null default now())");
  const dir = path.join(process.cwd(), "db", "migrations"), ran: string[] = [];
  const done = new Set((await db.query<{ name: string }>("select name from migrations")).map((r) => r.name));
  for (const name of (await readdir(dir)).filter((f) => /^\w+\.sql$/.test(f) && !done.has(f)).sort()) {
    const body = await readFile(path.join(dir, name), "utf8");
    await db.exec(`begin;\n${body}\ninsert into migrations (name) values ('${name}');\ncommit;`);
    ran.push(name);
  }
  return ran;
}

const held = globalThis as unknown as { greenprintDb?: Promise<Db | null> };
/** Null when nothing is set up yet, so the calculator itself keeps working without a database. */
export function getDb(): Promise<Db | null> {
  held.greenprintDb ??= (async () => {
    if (process.env.DATABASE_URL) return postgresDb(process.env.DATABASE_URL);
    return process.env.NODE_ENV === "production" ? null : embeddedDb(localDir());
  })().catch((e) => { held.greenprintDb = undefined; throw e; });
  return held.greenprintDb;
}
export const openForScript = async (): Promise<Db> => (process.env.DATABASE_URL ? postgresDb(process.env.DATABASE_URL) : embeddedDb(localDir()));
