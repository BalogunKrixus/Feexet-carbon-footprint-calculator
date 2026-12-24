# GreenPrint

A carbon footprint calculator for Nigeria, by Feexet. Puff-Puff, a small round guide, asks about an ordinary day and works out the footprint with you.

- `components/journey/flow.ts` is the script: every question, answer, reaction and line he says.
- `components/guide/` draws him. `cast.ts` lists his poses and the things he picks up; the pictures are in `public/art`.
- `config/factors.ts` holds every number with its source. `engine/` does the sums and picks the advice from `content/actions.ts`.
- `npm test` checks the sums, that all parts add up to the total, and the advice for 6,000 made-up people.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
