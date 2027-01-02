import Link from "next/link";
import { Guide, Sources, Table } from "@/components/site/Guide";
import { FACTORS } from "@/config/factors";
import { metaOf } from "@/config/site";

export const metadata = metaOf("/how-it-works");
const E = FACTORS.emission, gen = 10 * 52, home = 4;

export default function HowItWorks() {
  return (
    <Guide path="/how-it-works" next={["/guides/generator-carbon-emissions", "/guides/transport-carbon-emissions", "/guides/nigeria-carbon-footprint"]}
      answer={<p>List what you use in a year, multiply each thing by how much carbon it gives off, then add everything up. Divide whatever your home shares by the number of people in it.</p>}>
      <h2>The steps</h2>
      <ol>
        <li><b>Write down amounts for a year.</b> Litres of petrol, kilograms of gas, units of light, kilometres travelled.</li>
        <li><b>Multiply each by its emission factor.</b> That is how many kilograms of carbon one litre, kilogram, unit or kilometre gives off.</li>
        <li><b>Divide shared things by the people at home.</b> The generator, cooking and light serve everyone. Your travel, food and clothes are yours alone.</li>
        <li><b>Add them up.</b> 1,000 kg is one tonne.</li>
      </ol>
      <h2>An example</h2>
      <p>A home of {home} puts 10 litres of petrol in the generator each week. That is {gen} litres a year. At {E.petrolPerLitre} kg a litre it gives off {Math.round(gen * E.petrolPerLitre).toLocaleString("en-NG")} kg, which is about {Math.round((gen * E.petrolPerLitre) / home)} kg for each person.</p>

      <h2>The emission factors we use</h2>
      <p>These are in kilograms of CO2e. That means carbon dioxide plus methane and nitrous oxide, counted by how much each warms the planet over 100 years.</p>
      <Table caption="Fuel and electricity" head={["What you use", "kg of CO2e", "For each"]} rows={[
        ["Petrol", E.petrolPerLitre, "litre"], ["Diesel", E.dieselPerLitre.toFixed(2), "litre"], ["Cooking gas (LPG)", E.lpgPerKg.toFixed(2), "kg"], ["Kerosene", E.kerosenePerLitre, "litre"], ["Charcoal", E.charcoalPerKg, "kg"], ["Firewood", E.firewoodPerKg, "kg"], ["Grid electricity", E.gridPerKwh, "unit (kWh)"]]} />
      <Table caption="Transport, for each passenger" head={["How you travel", "kg of CO2e", "For each"]} rows={[
        ["Danfo or BRT", E.danfoPerKm, "km"], ["Keke", E.kekePerKm, "km"], ["Interstate bus", E.interstatePerKm, "km"], ["Okada", E.okadaPerKm, "km"], ["Flight, economy", E.flightPerKm, "km"], ["Bolt, Uber or inDrive", E.ridehailPerKm, "km"]]} />
      <Table caption="Food, shopping and rubbish" head={["What it is", "kg of CO2e", "For each"]} rows={[
        ["Beef or goat", E.redMeatPerServing.toFixed(1), "50 g piece"], ["All other food", E.otherFoodPerYear, "person a year"], ["New clothing", E.newGarment, "item"], ["New phone, TV or laptop", E.newDevice, "item"], ["Rubbish collected by truck", E.wasteCollected.toFixed(1), "kg"], ["Rubbish dumped", E.wasteDumped, "kg"], ["Rubbish burned", E.wasteBurned, "kg"]]} />

      <h2>Where the figures come from</h2>
      <ul>
        <li><b>Petrol, diesel, gas and kerosene</b> use the 2006 IPCC Guidelines, which governments use for their own reports.</li>
        <li><b>Grid electricity</b> starts from Climate Analytics’ 389 g for each unit generated in Nigeria. We add 15% for what is lost in the wires.</li>
        <li><b>Firewood and charcoal</b> count only the wood cut faster than it grows back. For Nigeria that is 39%. Methane from the smoke is always counted.</li>
        <li><b>Danfo, keke, okada and ride-hailing</b> are our own estimates for Nigerian roads. They depend on how much fuel each uses and how many people are aboard.</li>
        <li><b>Flights</b> use UK Government factors for 2023, with the extra warming that happens at altitude.</li>
        <li><b>Beef and goat</b> follow Poore and Nemecek’s 2018 study of farms around the world.</li>
      </ul>

      <h2>How sure we are</h2>
      <p>Fuel figures are solid, because a litre of petrol burns the same way everywhere. Transport, food and waste are less certain. That is why the calculator shows a range with your result and not just one number.</p>
      <h2>What it leaves out</h2>
      <p>It does not count building your house, making your car or furniture, or services such as schools, hospitals and banks. Your true footprint is higher than the result.</p>
      <p>Seen a figure you think is wrong? Tell us through <a href="https://feexet.com/">feexet.com</a>. You can also read how the result compares with the <Link href="/guides/nigeria-carbon-footprint">average for Nigeria</Link>.</p>
      <Sources items={[
        ["IPCC 2006 Guidelines, Volume 2: Energy", "https://www.ipcc-nggip.iges.or.jp/public/2006gl/vol2.html"],
        ["Climate Analytics: Nigeria’s power sector", "https://1p5ndc-pathways.climateanalytics.org/countries/nigeria/sectors/power"],
        ["UK Government conversion factors, 2023", "https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2023"],
        ["MoFuSS: how much firewood grows back", "https://www.mofuss.unam.mx/"],
        ["Poore and Nemecek 2018, Science", "https://www.science.org/doi/10.1126/science.aaq0216"],
        ["World Bank: What a Waste", "https://datatopics.worldbank.org/what-a-waste/"]]} />
    </Guide>
  );
}
