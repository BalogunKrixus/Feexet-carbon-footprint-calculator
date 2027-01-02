import Link from "next/link";
import { Guide, Sources, Table } from "@/components/site/Guide";
import { AFRICA, REGIONS as R, YEAR } from "@/config/africa";
import { metaOf } from "@/config/site";

export const metadata = metaOf("/guides/africa-carbon-footprint");
const t = (x: number) => x.toFixed(1), rank = (c: string) => AFRICA.findIndex(([n]) => n === c) + 1, of = (c: string) => t(AFRICA[rank(c) - 1][1]);

export default function Africa() {
  const top = AFRICA[0], low = AFRICA[AFRICA.length - 1];
  return (
    <Guide path="/guides/africa-carbon-footprint" next={["/guides/nigeria-carbon-footprint", "/how-it-works", "/guides/electricity-carbon-footprint"]}
      answer={<p>Africa gave off about {t(R.africa)} tonnes of greenhouse gases for each person in {YEAR}, less than half the world average of {t(R.world)}. It ranges from {t(low[1])} tonnes in {low[0]} to {t(top[1])} in the {top[0]}.</p>}>
      <h2>Some of the largest countries</h2>
      <ul>
        <li><b>South Africa:</b> {of("South Africa")} tonnes. Most of its electricity comes from coal.</li>
        <li><b>Egypt:</b> {of("Egypt")} tonnes.</li>
        <li><b>Ethiopia:</b> {of("Ethiopia")} tonnes.</li>
        <li><b>Kenya:</b> {of("Kenya")} tonnes.</li>
        <li><b>Nigeria:</b> {of("Nigeria")} tonnes, number {rank("Nigeria")} of {AFRICA.length}. <Link href="/guides/nigeria-carbon-footprint">See more on Nigeria</Link>.</li>
        <li><b>Ghana:</b> {of("Ghana")} tonnes.</li>
      </ul>

      <h2>All {AFRICA.length} countries, ranked</h2>
      <Table caption={`Greenhouse gases per person, ${YEAR}, in tonnes of CO2e`} head={["Country", "Rank", "Tonnes each"]} rows={AFRICA.map(([n, v], i) => [n, i + 1, t(v)])} mark="Nigeria" />

      <h2>Why are some countries so high?</h2>
      <p>The figures count farming and land as well as fuel. Where forest is cleared or burned, or where there are many cattle and few people, the total for each person rises sharply. It does not mean people there live high-carbon lives.</p>
      <p>Producing oil and gas has the same effect. The carbon is counted where the fuel is produced, even when it is sold and used elsewhere.</p>

      <h2>Can I calculate my own footprint outside Nigeria?</h2>
      <p>GreenPrint is built on Nigerian figures for electricity, transport and cooking, so results for other countries may be off. The fuel figures hold anywhere: a litre of petrol gives off the same carbon in Accra, Nairobi or Lagos. Try the <Link href="/guides/generator-carbon-emissions">generator</Link> and <Link href="/guides/cooking-gas-carbon-footprint">cooking fuel</Link> calculators.</p>

      <h2>Use this list</h2>
      <p>You are welcome to quote it. Please credit Our World in Data for the figures, and link to this page if it helped you.</p>
      <Sources items={[["Our World in Data: greenhouse gas emissions per person, from Jones et al. (2025)", "https://ourworldindata.org/grapher/per-capita-ghg-emissions"]]} />
    </Guide>
  );
}
