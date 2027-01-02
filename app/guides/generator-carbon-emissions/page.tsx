import Link from "next/link";
import { Guide, Sources, Table } from "@/components/site/Guide";
import { Sum } from "@/components/site/Sum";
import { FACTORS } from "@/config/factors";
import { metaOf } from "@/config/site";

export const metadata = metaOf("/guides/generator-carbon-emissions");
const { petrolPerLitre: P, dieselPerLitre: D } = FACTORS.emission, n = (x: number) => Math.round(x).toLocaleString("en-NG");

export default function Generator() {
  return (
    <Guide path="/guides/generator-carbon-emissions" next={["/guides/electricity-carbon-footprint", "/guides/cooking-gas-carbon-footprint", "/how-it-works"]}
      answer={<p>A petrol generator gives off about {P} kg of CO2e for every litre it burns. Diesel gives off about {D.toFixed(2)} kg. So 10 litres of petrol a week comes to around {n(10 * 52 * P)} kg a year.</p>}>
      <Sum title="Generator emissions calculator" amount={{ label: "Fuel you buy each week", unit: "litres", start: 10, max: 5000 }} choice={{ label: "Fuel", options: [{ label: "Petrol", each: P }, { label: "Diesel", each: D }] }} times={52} shared note="Count only what goes into the generator, not the car." />

      <h2>How to work it out yourself</h2>
      <p>Multiply the litres you buy by {P} for petrol or {D.toFixed(2)} for diesel. You don’t need the size of the generator or the hours it runs, because the fuel already accounts for both.</p>
      <Table caption="CO2e from a generator, in kg" head={["Litres a week", "Petrol, a month", "Petrol, a year", "Diesel, a year"]} rows={[3, 5, 10, 25, 50, 100].map((l) => [`${l} litres`, n((l * 52 * P) / 12), n(l * 52 * P), n(l * 52 * D)])} />

      <h2>What does a typical home use?</h2>
      <p>A 2025 survey of 104 Nigerian households by Ze-Gen found an average of 14.8 litres a month. That gives off about {n(14.8 * 12 * P)} kg a year for the home. It was a small survey, so treat it as a rough guide.</p>

      <h2>Why one litre weighs more than itself</h2>
      <p>A litre of petrol weighs about three quarters of a kilogram, yet it makes more than two kilograms of CO2. The carbon in the fuel joins with oxygen from the air as it burns, and the oxygen adds most of the weight.</p>

      <h2>How to cut it</h2>
      <ul>
        <li><b>Switch off what you don’t need.</b> A lighter load burns less fuel. Air conditioners, irons and water heaters pull the most.</li>
        <li><b>Run it for fewer hours.</b> Charge phones, lamps and power banks together while it is on.</li>
        <li><b>Change to LED bulbs.</b> They give the same light for much less power.</li>
        <li><b>Use an inverter or solar for the small things.</b> Fans, lights, TV and Wi-Fi are the easiest to move first.</li>
      </ul>
      <p><b>Stay safe.</b> Never run a generator indoors, on a closed balcony or near a window. Its fumes contain carbon monoxide, which has no smell and can kill.</p>
      <p>Light from the grid has a footprint too. See <Link href="/guides/electricity-carbon-footprint">how much each unit of electricity gives off</Link>.</p>
      <Sources items={[["IPCC 2006 Guidelines, Volume 2: Energy", "https://www.ipcc-nggip.iges.or.jp/public/2006gl/vol2.html"]]} />
    </Guide>
  );
}
