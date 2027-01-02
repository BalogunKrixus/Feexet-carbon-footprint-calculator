import Link from "next/link";
import { Guide, Sources, Table } from "@/components/site/Guide";
import { Sum } from "@/components/site/Sum";
import { FACTORS } from "@/config/factors";
import { metaOf } from "@/config/site";

export const metadata = metaOf("/guides/transport-carbon-emissions");
const E = FACTORS.emission, DAYS = FACTORS.bands.travelDaysPerYear, KM = 20, n = (x: number) => Math.round(x).toLocaleString("en-NG");
/** An everyday car at 10 km to the litre. Only for this page: the full calculator asks for litres instead. */
const CAR = E.petrolPerLitre / 10;
const WAYS = [
  { label: "Danfo or BRT", each: E.danfoPerKm }, { label: "Keke", each: E.kekePerKm }, { label: "Okada", each: E.okadaPerKm }, { label: "Car with 4 people", each: CAR / 4 },
  { label: "Bolt, Uber or inDrive", each: E.ridehailPerKm }, { label: "Car, driving alone", each: CAR },
].sort((a, b) => a.each - b.each);

export default function Transport() {
  return (
    <Guide path="/guides/transport-carbon-emissions" next={["/guides/generator-carbon-emissions", "/guides/nigeria-carbon-footprint", "/how-it-works"]}
      answer={<p>A full danfo or BRT is the cleanest way to ride. Driving alone gives off about {Math.round(CAR / E.danfoPerKm)} times as much carbon for every kilometre. Walking and cycling burn no fuel at all.</p>}>
      <Sum title="Trip emissions calculator" amount={{ label: "Kilometres you travel each day", unit: "km", start: KM, max: 2000 }} choice={{ label: "How you travel", options: WAYS }} times={DAYS} note={`Counts ${DAYS} travel days a year. Add both directions of your trip.`} />

      <h2>Each way of travelling, compared</h2>
      <Table caption="CO2e for each passenger" head={["How you travel", "Grams for each km", `kg a year at ${KM} km a day`]} rows={WAYS.map((w) => [w.label, n(w.each * 1000), n(w.each * KM * DAYS)])} />
      <p>The car rows assume 10 km to a litre. Lagos traffic can be much worse than that. If you know your litres, multiply them by {E.petrolPerLitre} instead.</p>

      <h2>Why does the danfo win?</h2>
      <p>It burns more fuel than a car, but about 14 people share it. What matters is fuel divided by passengers. That is also why filling your own car with three friends cuts each person’s share to a quarter.</p>
      <h2>Is Bolt or Uber better than driving?</h2>
      <p>Only slightly, by our estimate. The driver also covers distance with nobody in the back, going from one pickup to the next. Sharing the ride helps more.</p>

      <h2>Trips between states and flights</h2>
      <Table caption="A return trip for one passenger" head={["Trip", "kg of CO2e"]} rows={[["700 km by interstate bus", n(FACTORS.bands.interstateReturnKm * E.interstatePerKm)], ["Lagos to Abuja by air", n(FACTORS.bands.returnFlightKm.nigeria * E.flightPerKm)], ["Lagos to London or Dubai by air", n(FACTORS.bands.returnFlightKm.beyond * E.flightPerKm)]]} />
      <p>One return flight to London can outweigh a whole year of riding danfo to work.</p>

      <h2>Easy ways to cut it</h2>
      <ul>
        <li><b>Share the car.</b> Colleagues and neighbours often go the same way.</li>
        <li><b>Put errands together.</b> One longer trip beats three short ones.</li>
        <li><b>Keep tyres properly pumped.</b> Soft tyres burn more fuel.</li>
        <li><b>Switch off in a standstill.</b> Waiting with the engine on uses petrol and takes you nowhere.</li>
      </ul>
      <p>The danfo, keke, okada and ride-hailing figures are our own estimates for Nigerian roads. <Link href="/how-it-works">See how we got them</Link>.</p>
      <Sources items={[["IPCC 2006 Guidelines, Volume 2: Energy", "https://www.ipcc-nggip.iges.or.jp/public/2006gl/vol2.html"], ["UK Government conversion factors, 2023 (flights)", "https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2023"]]} />
    </Guide>
  );
}
