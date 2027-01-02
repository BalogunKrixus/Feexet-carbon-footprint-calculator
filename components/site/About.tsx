import Link from "next/link";
import { FACTORS } from "@/config/factors";
import { GUIDES, HOME, SITE } from "@/config/site";
import { Cards, Data, FEEXET, Foot } from "./Guide";
import css from "./site.module.css";

/** Sits under the calculator's first screen and goes away once someone starts. It is in the page from the server, so search engines can read it. */
export function About() {
  const E = FACTORS.emission;
  return (
    <div className={`gp-about ${css.page} ${css.about}`} id="about">
      <Data of={{ "@context": "https://schema.org", "@graph": [
        { "@type": "WebSite", "@id": `${SITE}/#website`, name: "GreenPrint", alternateName: ["GreenPrint by Feexet", "Feexet carbon calculator"], url: `${SITE}/`, inLanguage: "en-NG", publisher: FEEXET },
        { "@type": "WebApplication", name: "GreenPrint carbon footprint calculator", url: `${SITE}/`, description: HOME.description, applicationCategory: "LifestyleApplication", operatingSystem: "Any", browserRequirements: "Needs JavaScript", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "NGN" }, inLanguage: "en-NG", areaServed: { "@type": "Country", name: "Nigeria" }, publisher: FEEXET }] }} />
      <div className={css.text}>
        <h1>A free carbon footprint calculator, made for Nigeria</h1>
        <p className={css.lead}>GreenPrint works out how much carbon your daily life puts in the air. It asks about the way people here really live: the generator, the gas cylinder, the danfo, the hours of light. You get your yearly total, the biggest causes, and changes that suit you.</p>

        <h2>What it counts</h2>
        <ul>
          <li><b>Power:</b> light from the grid, your generator, and any solar or inverter.</li>
          <li><b>Cooking:</b> gas, kerosene, charcoal, firewood or electric.</li>
          <li><b>Getting around:</b> car, danfo, BRT, keke, okada, Bolt, trips between states and flights.</li>
          <li><b>Food, shopping and rubbish:</b> what you eat, what you buy new, and where your waste goes.</li>
        </ul>

        <h2>How it works</h2>
        <p>Each answer becomes an amount, such as litres of petrol a year. We multiply it by how much carbon that thing gives off. One litre of petrol is {E.petrolPerLitre} kg, one kilogram of cooking gas is {E.lpgPerKg.toFixed(1)} kg, and one unit of grid electricity is {E.gridPerKwh} kg. Things a home shares are divided by the people in it. <Link href="/how-it-works">See every figure and its source</Link>.</p>

        <h2>Common questions</h2>
        <h3>Is it free?</h3>
        <p>Yes. There is no sign-up and nothing to pay.</p>
        <h3>How accurate is it?</h3>
        <p>It is a good estimate, not a measurement. Your result comes with a range, because nobody knows their exact litres or kilometres.</p>
        <h3>What happens to my answers?</h3>
        <p>They stay on your device unless you choose to share them. <Link href="/privacy">Read what we keep</Link>.</p>
        <h3>Can I use it outside Nigeria?</h3>
        <p>You can try it, but your result may be off. The electricity, transport and cooking figures are for Nigeria. You can still <Link href="/guides/africa-carbon-footprint">compare every African country</Link>.</p>
      </div>
      <section className={css.more}><h2>Guides and small calculators</h2><Cards pages={GUIDES} /></section>
      <Foot />
    </div>
  );
}
