# GreenPrint

A carbon footprint calculator for Nigeria, by Feexet. Patsy, a small round guide, asks about an ordinary day and works out the footprint with you. People can choose to share their answers, and staff see the totals on a private dashboard.

## Where things are

- `components/journey/flow.ts` is the script: every question, answer, reaction and line he says.
- `components/guide/` draws him. `cast.ts` lists his poses and the things he picks up; the pictures are in `public/art`.
- `config/factors.ts` holds every number with its source. `engine/` does the sums and picks the advice from `content/actions.ts`.
- `config/sharing.ts` and `lib/share.ts` say exactly what may leave a person's device.
- `lib/server/` is the backend: database, sign-in, limits and every dashboard figure. `db/migrations/` holds the tables.
- `config/site.ts` lists every public page with its Google title and description. The sitemap, menus and links read it. The pages are in `app/guides/` and `app/how-it-works/`, and take their numbers from `config/factors.ts`. Change a page's `updated` date only when its content really changes.
- `config/africa.ts` holds emissions per person for each African country. Refresh it once a year from the address in the file.
- `app/dashboard/` is the staff dashboard. `app/privacy/` tells people what is kept and lets them delete it.

## Run it

```bash
npm install
npm run db -- staff you@example.com "Your Name" admin   # prints a password once
npm run db -- demo                                      # optional made-up people
npm run dev
```

With no `DATABASE_URL`, everything is kept in `.data/` on your computer, so there is nothing else to install. Stop `npm run dev` before running `npm run db`, because only one program can use that copy at a time.

`npm test` checks the sums, the advice for 6,000 made-up people, and the database rules. To run the database checks on a real server, set `TEST_DATABASE_URL` to an empty database.

## Put it live

The database is on [Neon](https://neon.com).

1. Create a Neon project. Pick the region closest to where the Vercel functions run.
2. In Neon, press **Connect**, turn **Connection pooling** off, and copy that **direct** address. On your own computer, in this folder, run these one at a time. The first waits for you to paste the address and press Enter, and shows nothing, so the address never lands in your history:

   ```bash
   read -rs DATABASE_URL && export DATABASE_URL
   npm run db -- migrate
   npm run db -- staff you@example.com "Your Name" admin
   unset DATABASE_URL
   ```
3. In Vercel, set `DATABASE_URL` to Neon's **pooled** connection string and `CRON_SECRET` to a long random text, for Production only.
4. Deploy, then turn on Neon's backups and history to suit your plan.

`neon.ts` and `.neon` come from Neon's own tool. `neon env pull` writes the **live** address to `.env.local`, so also keep a `.env.development.local` holding just `DATABASE_URL=`. That keeps `npm run dev` on the practice data. `npm start` does use the live database.

Without `DATABASE_URL` the calculator still works, and sharing stays off.

Run `migrate` again after adding a file to `db/migrations/`. Never edit a file there that has already run.

## Who sees what

| Role | Dashboard | State and promise files | People list and answers file | Groups under 10 |
|---|---|---|---|---|
| admin | Yes | Yes | Yes, as two separate files | Shown |
| analyst, partner | Yes | Yes | No | Hidden |

When hiding one small group would let someone work it out from the total, the next smallest is hidden too.

The people list holds a reference, first name, state, date and whether the person can be contacted. Phone numbers and emails are in their own contacts file, only for asking a few people whether they took part. The answers file has no names or references, so the two are never side by side. Share the people list only with someone checking the numbers, because that is what people agree to. If the wording in `components/journey/Consent.tsx` changes, change `CONSENT_VERSION` too, and people are asked again.

Sign-ins, looks at the people list and downloads are recorded in `audit_log`.

## CleanSweep

Once a day `/api/cron` asks CleanSweep for its totals and shows them beside each state's figures. CleanSweep serves them at `GET /api/stats/monthly`. Set the same long random text as `STATS_API_KEY` on CleanSweep and `CLEANSWEEP_STATS_KEY` here, and set `CLEANSWEEP_STATS_URL` to the full address. It answers with every month so far:

```json
{ "rows": [{ "state": "Lagos", "month": "2026-11", "issueType": "Illegal Dumping", "reports": 12, "resolved": 7, "volunteers": 40 }] }
```

Only reports a CleanSweep admin has accepted are counted. The state is read from the written address, and is `Unknown` when the address names none. Totals only: no people, photos, addresses or map points.

## Using the figures

People choose to take part, so they are not a representative sample of Nigeria. Say "of the people who took part". Each response records the version of the factors used, so raise `version` in `config/factors.ts` whenever a number changes.
