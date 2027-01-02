import Link from "next/link";
import { Guide, Sources, Table } from "@/components/site/Guide";
import { AFRICA, REGIONS as R, YEAR } from "@/config/africa";
import { FACTORS } from "@/config/factors";
import { metaOf } from "@/config/site";

export const metadata = metaOf("/guides/nigeria-carbon-footprint");
const of = (c: string) => AFRICA.find(([n]) => n === c)![1], NG = of("Nigeria"), t = (x: number) => x.toFixed(1);

export default function Nigeria() {
  const rows: [string, number][] = [["Nigeria", NG], ["Ghana", of("Ghana")], ["Kenya", of("Kenya")], ["South Africa", of("South Africa")], ["Africa", R.africa], ["India", R.india], ["United Kingdom", R.uk], ["World", R.world], ["China", R.china], ["United States", R.usa]];
  return (
    <Guide path="/guides/nigeria-carbon-footprint" next={["/guides/africa-carbon-footprint", "/guides/generator-carbon-emissions", "/how-it-works"]}
      answer={<p>Nigeria gave off about {t(NG)} tonnes of greenhouse gases for each person in {YEAR}. The average was {t(R.africa)} tonnes for Africa and {t(R.world)} tonnes for the world.</p>}>
      <Table caption={`Greenhouse gases per person, ${YEAR}, in tonnes of CO2e`} head={["Place", "Tonnes each"]} rows={rows.sort((a, b) => a[1] - b[1]).map(([n, v]) => [n, t(v)])} mark="Nigeria" />

      <h2>What the figure covers</h2>
      <p>It takes everything released inside Nigeria and divides it by the number of people. That includes oil and gas production, farming, and clearing land and forest, as well as homes and cars. It is not what one person causes by their own choices.</p>
      <h2>What about a person’s own lifestyle?</h2>
      <p>The Hot or Cool Institute measures that instead. It counts what people buy and use, including goods made abroad. Its 2025 report puts the average Nigerian at about 1.5 tonnes a year, and the average American at 18.</p>
      <p>The Institute’s earlier report said the world needs to average {FACTORS.benchmarks.target2030} tonnes each by 2030 to keep warming to 1.5 degrees. The average Nigerian is already under that.</p>

      <h2>If it’s so low, why does it matter?</h2>
      <ul>
        <li><b>It hides big differences.</b> A home with a large generator and two cars can be many times the average.</li>
        <li><b>It costs money.</b> Petrol, diesel and gas are among the largest bills in many homes, and cutting carbon usually cuts those too.</li>
        <li><b>It affects health.</b> Generator fumes and kitchen smoke harm the people closest to them.</li>
        <li><b>It helps with planning.</b> Good figures show governments and funders where clean power and cooking are needed most.</li>
      </ul>

      <h2>How do you compare?</h2>
      <p>The <Link href="/">GreenPrint calculator</Link> gives you your own yearly total, with the biggest causes first. You can also see <Link href="/guides/africa-carbon-footprint">every African country ranked</Link>.</p>
      <Sources items={[["Our World in Data: greenhouse gas emissions per person, from Jones et al. (2025)", "https://ourworldindata.org/grapher/per-capita-ghg-emissions"], ["Hot or Cool Institute: A Climate for Sufficiency (2025)", "https://hotorcool.org/publications/a-climate-for-sufficiency-1-5-degree-lifestyles-report/"], ["Hot or Cool Institute: 1.5-Degree Lifestyles (2021)", "https://hotorcool.org/resources/1-5-degree-lifestyles-towards-a-fair-consumption-space-for-all/"]]} />
    </Guide>
  );
}
