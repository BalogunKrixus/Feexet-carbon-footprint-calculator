"use client";

import { useEffect, useState } from "react";
import type { Person } from "@/lib/server/insights";
import { Card } from "./charts";
import { day, num } from "./view";
import css from "./dashboard.module.css";

const FILES = [
  ["people", "People", "Reference, first name, state and date. Show this to someone checking that the numbers are real."],
  ["contacts", "Contacts", "Phone or email of people who left one. Use it only to ask a few whether they took part."],
  ["responses", "Answers", "One row per person with every answer and footprint, and no names."],
  ["states", "States", "Every fact, state by state."],
  ["promises", "Promises", "What people promised, and how many kept it."],
] as const;

/** Admins only. The server refuses everyone else, whatever the page shows. */
export function People({ query }: { query: string }) {
  const [find, setFind] = useState(""), [page, setPage] = useState(0), [got, setGot] = useState<{ rows: Person[]; total: number } | null>(null), [failed, setFailed] = useState(false);
  useEffect(() => {
    const stop = new AbortController(), t = setTimeout(async () => {
      try {
        const p = new URLSearchParams(query); p.set("page", String(page)); if (find.trim()) p.set("find", find.trim());
        const r = await fetch(`/dashboard/people?${p}`, { signal: stop.signal });
        if (!r.ok) throw new Error(String(r.status));
        setGot(await r.json()); setFailed(false);
      } catch { if (!stop.signal.aborted) setFailed(true); }
    }, find ? 250 : 0);
    return () => { clearTimeout(t); stop.abort(); };
  }, [query, find, page]);
  const pages = Math.max(1, Math.ceil((got?.total ?? 0) / 50));
  return (
    <>
      <Card wide title="Download the data" sub="Each file follows the filters above and opens in Excel or Google Sheets.">
        <ul className={css.files}>{FILES.map(([kind, name, about]) => <li key={kind}><p><b>{name}</b>{about}</p><a className={css.soft} href={`/dashboard/export?kind=${kind}&${query}`} aria-label={`Download ${name.toLowerCase()}`}>Download</a></li>)}</ul>
      </Card>
      <Card wide title="Who took part" sub="First names people agreed to share. Answers are never shown beside a name.">
        <div className={css.tools}><label className={css.pick}><span>Find a name</span><input type="search" value={find} onChange={(e) => { setFind(e.target.value); setPage(0); }} placeholder="Ada" /></label><span className={css.quiet} role="status">{got && !failed ? `${num(got.total)} ${got.total === 1 ? "person" : "people"}` : ""}</span></div>
        {failed ? <p className={css.quiet} role="alert">The list didn’t load. Check your network, or sign in again.</p> : !got ? <p className={css.quiet}>Loading</p> : got.rows.length ? <>
          <div className={css.scroll}><table className={css.names}><thead><tr><th scope="col">First name</th><th scope="col">State</th><th scope="col">Shared</th><th scope="col">Can be contacted</th><th scope="col">Reference</th></tr></thead>
            <tbody>{got.rows.map((r) => <tr key={r.ref + r.shared}><th scope="row">{r.name ?? <small>Not given</small>}</th><td>{r.state}</td><td>{day(r.shared)} {r.shared.slice(0, 4)}</td><td>{r.contactable ? "Yes" : "No"}</td><td>{r.ref}</td></tr>)}</tbody></table></div>
          {pages > 1 && <div className={css.pager}><button type="button" className={css.soft} disabled={!page} onClick={() => setPage(page - 1)}>Newer</button><span>Page {page + 1} of {pages}</span><button type="button" className={css.soft} disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Older</button></div>}
        </> : <p className={css.quiet}>{find ? "Nobody matches that name." : "Nobody has shared yet."}</p>}
      </Card>
    </>
  );
}
