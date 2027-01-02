import Link from "next/link";
import { Guide, Sources, Table } from "@/components/site/Guide";
import { Sum } from "@/components/site/Sum";
import { fullYearCooking } from "@/engine/calculate";
import { FACTORS } from "@/config/factors";
import { metaOf } from "@/config/site";

export const metadata = metaOf("/guides/cooking-gas-carbon-footprint");
const E = FACTORS.emission, Y = FACTORS.cooking.fullYear, n = (x: number) => Math.round(x).toLocaleString("en-NG");
const YEAR = ([["Cooking gas", "gas-lpg", "kg"], ["Kerosene", "kerosene", "litres"], ["Electric cooking", "electric", "units"], ["Firewood", "firewood", "kg"], ["Charcoal", "charcoal", "kg"]] as const).map(([name, fuel, unit]) => ({ name, used: `${n(Y[fuel])} ${unit}`, kg: fullYearCooking(fuel) })).sort((a, b) => a.kg - b.kg);

export default function CookingGas() {
  const gas = fullYearCooking("gas-lpg");
  return (
    <Guide path="/guides/cooking-gas-carbon-footprint" next={["/guides/generator-carbon-emissions", "/guides/electricity-carbon-footprint", "/how-it-works"]}
      answer={<p>Cooking gas has the smallest footprint of the common fuels. A full 12.5 kg cylinder gives off about {n(12.5 * E.lpgPerKg)} kg of CO2e. Cooking the same meals on charcoal gives off about {Math.round(fullYearCooking("charcoal") / gas)} times as much.</p>}>
      <Sum title="Cooking fuel calculator" amount={{ label: "How much you buy each month", unit: "kg or L", start: 12.5, max: 2000 }} choice={{ label: "Fuel", options: [{ label: "Cooking gas (kg)", each: E.lpgPerKg }, { label: "Kerosene (litres)", each: E.kerosenePerLitre }, { label: "Charcoal (kg)", each: E.charcoalPerKg }, { label: "Firewood (kg)", each: E.firewoodPerKg }] }} times={12} shared />

      <h2>A year of cooking, compared</h2>
      <p>An average home that cooks with gas buys about {Y["gas-lpg"]} kg a year, according to the National Bureau of Statistics’ 2024 energy survey. This table shows what it would take to cook the same food on each fuel.</p>
      <Table caption="One year of cooking for a whole home" head={["Fuel", "Amount used", "kg of CO2e"]} rows={YEAR.map((r) => [r.name, r.used, n(r.kg)])} mark="Cooking gas" />

      <h2>Cooking gas by cylinder size</h2>
      <Table caption="CO2e from one full cylinder" head={["Cylinder", "kg of CO2e"]} rows={[3, 5, 6, 12.5, 25, 50].map((k) => [`${k} kg`, n(k * E.lpgPerKg)])} />

      <h2>Why is charcoal so high?</h2>
      <p>Most of the damage happens before you buy it. It takes about 4 kg of wood to make 1 kg of charcoal, and the kiln releases methane, a strong warming gas.</p>
      <h2>Isn’t firewood natural?</h2>
      <p>Trees take carbon back as they regrow, so we don’t count all of it. In Nigeria, about 39% of the wood is cut faster than it grows back, and that part counts. Open fires also waste most of their heat and give off methane.</p>
      <p>There is a second reason to change. Smoke from wood and charcoal harms the lungs of whoever cooks, and of the children nearby.</p>

      <h2>How to use less, whatever you cook with</h2>
      <ul>
        <li><b>Cover the pot.</b> Food cooks faster and less heat escapes.</li>
        <li><b>Soak beans first.</b> They need far less time on the fire.</li>
        <li><b>Use a pressure cooker</b> for beans and tough meat.</li>
        <li><b>Keep the burner clean.</b> A steady blue flame means the gas is burning well.</li>
      </ul>
      <p>Want to see where cooking sits beside everything else? <Link href="/how-it-works">See how the full sum works</Link>.</p>
      <Sources items={[["IPCC 2006 Guidelines, Volume 2: Energy", "https://www.ipcc-nggip.iges.or.jp/public/2006gl/vol2.html"], ["MoFuSS: how much firewood grows back", "https://www.mofuss.unam.mx/"]]} />
    </Guide>
  );
}
