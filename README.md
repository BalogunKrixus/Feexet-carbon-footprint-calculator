# GreenPrint

A carbon footprint calculator for Nigeria, by Feexet. Patsy, a small round guide, asks about an ordinary day and works out the footprint with you. People can choose to share their answers, and staff see the totals on a private dashboard.

## Where things are

- `components/journey/flow.ts` is the script: every question, answer, reaction and line he says.
- `components/guide/` draws him. `cast.ts` lists his poses and the things he picks up; the pictures are in `public/art`.
- `config/factors.ts` holds every number with its source. `engine/` does the sums and picks the advice from `content/actions.ts`.
- `config/sharing.ts` and `lib/share.ts` say exactly what may leave a person's device.
- `lib/server/` is the backend: database, sign-in, limits and every dashboard figure. `db/migrations/` holds the tables.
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
2. Copy its **direct** connection string and create the tables and your account from your own computer. Start each command with a space so most shells leave it out of their history:

   ```bash
    DATABASE_URL='…' npm run db -- migrate
    DATABASE_URL='…' npm run db -- staff you@example.com "Your Name" admin
   ```
3. In Vercel, set `DATABASE_URL` to Neon's **pooled** connection string and `CRON_SECRET` to a long random text, for Production only.
4. Deploy, then turn on Neon's backups and history to suit your plan.

Without `DATABASE_URL` the calculator still works, and sharing stays off.

Run `migrate` again after adding a file to `db/migrations/`. Never edit a file there that has already run.

## Who sees what

| Role | Dashboard | State download | Individual responses | Groups under 10 |
|---|---|---|---|---|
| admin | Yes | Yes | Yes, with no names or ids | Shown |
| analyst, partner | Yes | Yes | No | Hidden |

When hiding one small group would let someone work it out from the total, the next smallest is hidden too.

Sign-ins and downloads are recorded in `audit_log`.

## CleanSweep

Once a day `/api/cron` asks CleanSweep for its totals and shows them beside each state's figures. CleanSweep serves them at `GET /api/stats/monthly`. Set the same long random text as `STATS_API_KEY` on CleanSweep and `CLEANSWEEP_STATS_KEY` here, and set `CLEANSWEEP_STATS_URL` to the full address. It answers with every month so far:

```json
{ "rows": [{ "state": "Lagos", "month": "2026-11", "issueType": "Illegal Dumping", "reports": 12, "resolved": 7, "volunteers": 40 }] }
```

Only reports a CleanSweep admin has accepted are counted. The state is read from the written address, and is `Unknown` when the address names none. Totals only: no people, photos, addresses or map points.

## Using the figures

People choose to take part, so they are not a representative sample of Nigeria. Say "of the people who took part". Each response records the version of the factors used, so raise `version` in `config/factors.ts` whenever a number changes.
