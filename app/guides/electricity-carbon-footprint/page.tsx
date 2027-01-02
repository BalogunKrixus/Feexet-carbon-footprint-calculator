import Link from "next/link";
import { Guide, Sources, Table } from "@/components/site/Guide";
import { Sum } from "@/components/site/Sum";
import { FACTORS } from "@/config/factors";
import { metaOf } from "@/config/site";

export const metadata = metaOf("/guides/electricity-carbon-footprint");
const G = FACTORS.emission.gridPerKwh, n = (x: number) => Math.round(x).toLocaleString("en-NG");

export default function Electricity() {
  return (
    <Guide path="/guides/electricity-carbon-footprint" next={["/guides/generator-carbon-emissions", "/guides/cooking-gas-carbon-footprint", "/how-it-works"]}
      answer={<p>Each unit of grid electricity (1 kWh) used at home in Nigeria gives off about {G} kg of CO2e. A home that uses 100 units a month is responsible for about {n(100 * 12 * G)} kg a year.</p>}>
      <Sum title="Electricity to CO2 calculator" amount={{ label: "Units you use each month", unit: "kWh", start: 100, max: 100000 }} choice={{ label: "Where it comes from", options: [{ label: "Nigeria’s national grid", each: G }] }} times={12} shared note="On a prepaid meter, add up the units on the month’s tokens." />

      <h2>Units to CO2, at a glance</h2>
      <Table caption="CO2e from grid electricity in Nigeria" head={["Units a month", "kg a month", "kg a year"]} rows={[50, 100, 150, 200, 300, 500].map((u) => [`${u} kWh`, n(u * G), n(u * 12 * G)])} />

      <h2>Where the figure comes from</h2>
      <p>Most of Nigeria’s grid power is made by burning gas, and the rest mainly comes from dams. Climate Analytics puts the mix at 389 g of CO2e for each unit generated. Some power is lost in the wires before it reaches you. We allow 15% for that, which brings it to about 460 g for each unit you use.</p>
      <p>Other bodies publish slightly different figures, because they use different years and methods. If a report you are writing names its own factor, use that one.</p>

      <h2>Is grid light cleaner than a generator?</h2>
      <p>Usually, yes. Small petrol generators waste much of their fuel as heat and noise. To check your own, multiply the <Link href="/guides/generator-carbon-emissions">litres your generator burns</Link> by {FACTORS.emission.petrolPerLitre} and compare the two.</p>

      <h2>How to use fewer units</h2>
      <ul>
        <li><b>Start with cooling.</b> An air conditioner can use more than everything else in the house. Set it a little warmer and close the doors.</li>
        <li><b>Choose inverter fridges and ACs</b> when the old one dies.</li>
        <li><b>Change to LED bulbs.</b></li>
        <li><b>Switch off at the socket</b> when light is off, so nothing starts by itself when it returns.</li>
        <li><b>Add solar if you can.</b> Every unit from your own panels replaces one from the grid or the generator.</li>
      </ul>
      <Sources items={[["Climate Analytics: Nigeria’s power sector", "https://1p5ndc-pathways.climateanalytics.org/countries/nigeria/sectors/power"]]} />
    </Guide>
  );
}
