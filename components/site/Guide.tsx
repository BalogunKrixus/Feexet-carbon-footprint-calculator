/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";
import { CAST } from "@/components/guide/cast";
import { Logo } from "@/components/Logo";
import { PAGES, SITE, pageAt, type Page, type Path } from "@/config/site";
import css from "./site.module.css";

/** Facts about the page that search engines read. "<" is escaped so the text can never close the tag. */
export const Data = ({ of }: { of: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(of).replace(/</g, "\\u003c") }} />;
export const FEEXET = { "@type": "Organization", "@id": "https://feexet.com/#organization", name: "Feexet", url: "https://feexet.com/" };
const dated = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export const Top = () => (
  <header className={css.top}>
    <Link href="/" className={css.logo} aria-label="GreenPrint home"><Logo /></Link>
    <nav aria-label="Main"><Link href="/guides">Guides</Link><Link href="/how-it-works">How it works</Link></nav>
  </header>
);
export const Foot = () => (
  <footer className={css.foot}>
    <nav aria-label="All pages"><Link href="/">Carbon footprint calculator</Link>{PAGES.map((p) => <Link key={p.path} href={p.path}>{p.name}</Link>)}<Link href="/privacy">Privacy</Link></nav>
    <p>GreenPrint is built by <a href="https://feexet.com/">Feexet</a> in Nigeria.</p>
  </footer>
);
export const Cards = ({ pages }: { pages: readonly Page[] }) => (
  <ul className={css.cards}>{pages.map((p) => <li key={p.path}><Link href={p.path}><span style={{ background: p.sky }}><img src={`/art/${p.art}.webp`} alt="" width={CAST[p.art][0]} height={CAST[p.art][1]} loading="lazy" /></span><b>{p.name}</b><i>{p.short}</i></Link></li>)}</ul>
);
export const Start = ({ children = "Work out your whole footprint" }: { children?: ReactNode }) => (
  <aside className={css.start}><p><b>{children}</b>The full calculator counts your light, generator, cooking, travel, food, shopping and rubbish. It takes about 4 minutes, with no sign-up.</p><Link href="/" className={css.btn}>Start the calculator</Link></aside>
);

export function Table({ caption, head, rows, mark }: { caption: string; head: string[]; rows: (string | number)[][]; /** First cell of the row to pick out. */ mark?: string }) {
  return (
    <div className={css.scroll} tabIndex={0} role="region" aria-label={caption}><table><caption>{caption}</caption>
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r[0]} data-mark={r[0] === mark || undefined}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
    </table></div>
  );
}
export const Sources = ({ items }: { items: [name: string, url: string][] }) => <section><h2>Sources</h2><ul>{items.map(([n, u]) => <li key={u}><a href={u} rel="noopener">{n}</a></li>)}</ul></section>;

/** The frame every guide shares: the answer first, then the working, then where to go next. */
export function Guide({ path, answer, next, children }: { path: Path; /** The short answer, straight under the heading. */ answer: ReactNode; next: Path[]; children: ReactNode }) {
  const p = pageAt(path), guide = path.startsWith("/guides/"), url = SITE + path;
  const trail = [["Calculator", "/"], ...(guide ? [["Guides", "/guides"]] : []), [p.name, path]];
  return (
    <div className={css.page}>
      <Data of={{ "@context": "https://schema.org", "@graph": [
        { "@type": "Article", headline: p.name, description: p.description, datePublished: "2027-01-02", dateModified: p.updated, inLanguage: "en-NG", mainEntityOfPage: url, image: `${SITE}/opengraph-image.png`, author: FEEXET, publisher: FEEXET },
        { "@type": "BreadcrumbList", itemListElement: trail.map(([name, to], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + to })) }] }} />
      <Top />
      <main>
        <article>
          <div className={css.hero} style={{ background: p.sky }}>
            <div><nav aria-label="You are here">{trail.slice(0, -1).map(([name, to]) => <Link key={to} href={to}>{name}</Link>)}</nav><h1>{p.name}</h1></div>
            <img src={`/art/${p.art}.webp`} alt="" width={CAST[p.art][0]} height={CAST[p.art][1]} />
          </div>
          <div className={css.text}>
            <div className={css.answer}>{answer}</div>
            {children}
            <p className={css.date}>By <a href="https://feexet.com/">Feexet</a>. Last checked on <time dateTime={p.updated}>{dated(p.updated)}</time>.</p>
          </div>
        </article>
        <Start />
        <section className={css.more}><h2>Read next</h2><Cards pages={next.map(pageAt)} /></section>
      </main>
      <Foot />
    </div>
  );
}
