import { Cards, Foot, Start, Top } from "@/components/site/Guide";
import { PAGES, meta } from "@/config/site";
import css from "@/components/site/site.module.css";

export const metadata = meta("/guides", "Carbon Footprint Guides and Calculators for Nigeria", "Simple guides and free calculators for the carbon in generators, cooking gas, transport and electricity in Nigeria, plus figures for every African country.", "website");

export default function Guides() {
  return (
    <div className={css.page}>
      <Top />
      <main>
        <div className={css.list}><h1>Carbon footprint guides for Nigeria</h1><p>Short answers about everyday carbon, each with the figures and sources behind it.</p><Cards pages={PAGES} /></div>
        <Start />
      </main>
      <Foot />
    </div>
  );
}
