import { FACTORS } from "@/config/factors";
import type { GreenPrintState, Result } from "@/store/state";
import { withPromises, type Advice } from "./recommend";
import { explain, headline, kgText, meaning, picture, strengths, trees } from "./insights";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const WHEN = { week: "This week", months: "Next few months", bigger: "A bigger move" };

/** Where the numbers come from. Anything we worked out ourselves says so. */
const METHOD: [string, string, string][] = [
  ["Petrol, diesel, kerosene, cooking gas", `${FACTORS.emission.petrolPerLitre}, ${FACTORS.emission.dieselPerLitre.toFixed(2)} and ${FACTORS.emission.kerosenePerLitre} kg a litre; ${FACTORS.emission.lpgPerKg.toFixed(1)} kg a kg`, "IPCC 2006 Guidelines, Volume 2"],
  ["Grid electricity", `${FACTORS.emission.gridPerKwh} kg a kWh used`, "Climate Analytics, 389 g a kWh generated in Nigeria, plus 15% for losses in the wires (our assumption)"],
  ["Solar and inverters", "Panels replace 15%, 35% or 60% of your grid power", "Our estimate, by how much of the home they run. An inverter with no panels adds 12%"],
  ["Firewood and charcoal", `${FACTORS.emission.firewoodPerKg} and ${FACTORS.emission.charcoalPerKg} kg a kg`, "IPCC 2006 factors, with 39% of Nigeria’s wood cut faster than it regrows (UNFCCC CDM report, 2024)"],
  ["Flights", `${FACTORS.emission.flightPerKm} kg a km`, "UK Government conversion factors 2023, short-haul economy, including effects at altitude"],
  ["Danfo, keke, okada, ride-hailing, buses between states", "Per person, per km", "Our estimate from typical fuel use and passengers on Nigerian roads"],
  ["Beef and goat", `${FACTORS.emission.redMeatPerServing.toFixed(1)} kg a 50 g piece`, "Poore and Nemecek, Science, 2018, mid-range for goat and beef"],
  ["Other food", `${FACTORS.emission.otherFoodPerYear} kg a year`, "Our estimate for a typical Nigerian diet"],
  ["Clothes and electronics", `${FACTORS.emission.newGarment} kg a garment, ${FACTORS.emission.newDevice} kg a device`, "Our estimate. Published figures vary widely"],
  ["Rubbish", `${FACTORS.bands.wasteKgPerYear} kg of rubbish a year`, "World Bank average for Sub-Saharan Africa, with the IPCC method for dumpsites and burning"],
  ["Cooking with a second fuel", "A quarter of the home’s cooking", "Scaled from the 96 kg of gas an average household buys a year (NBS energy survey, 2024)"],
  ["Average Nigerian", `${FACTORS.benchmarks.nigeria} tonnes`, "Our World in Data, 2024. Counts all emissions inside Nigeria, so it is a guide, not a like-for-like match"],
  ["Trees, for comparison", `About ${FACTORS.compare.treeKgPerYear} kg a grown tree a year`, "European Commission, MapMyTree. A round guide: it varies by species and age"],
  ["World average and 2030 goal", `${FACTORS.benchmarks.world} and ${FACTORS.benchmarks.target2030} tonnes`, "Hot or Cool Institute, 1.5-Degree Lifestyles"],
];

export function reportHtml(state: GreenPrintState, result: Result, ideas: Advice[], promised: boolean, date: string): string {
  const { profile } = state, b = FACTORS.benchmarks, after = withPromises(state, result, ideas.map((a) => a.id));
  const place = [profile.city, profile.state].filter((x) => x && x !== "Other").join(", ");
  const max = Math.max(result.tonnes, b.world) * 1.08, good = strengths(state);
  const scale: [string, number, string][] = [["You", result.tonnes, "#F2A93B"], ["Average Nigerian", b.nigeria, "#05A7B4"], ["2030 goal", b.target2030, "#2F8F55"], ["World average", b.world, "#8CA0AC"]];
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(profile.firstName)}'s GreenPrint Report</title><style>
@font-face{font-family:"Geist";src:url("/fonts/geist-latin.woff2") format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}body{font:15px/1.55 "Geist","Segoe UI",system-ui,sans-serif;color:#093350;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
main{max-width:780px;margin:0 auto;padding:44px 32px}header{display:flex;justify-content:space-between;gap:20px;font-size:14px;color:#4B6677}header b{font-size:20px;color:#05808B}
h1{font-size:34px;line-height:1.15;margin:34px 0 10px;max-width:17em}h2{font-size:21px;margin:38px 0 12px}.big{display:flex;align-items:center;gap:18px;padding:20px 24px;margin:18px 0;background:#093350;color:#fff;border-radius:18px}.big b{font-size:62px;line-height:1}
.row{display:grid;grid-template-columns:150px 1fr 60px;gap:12px;align-items:center;margin:8px 0}.row i{display:block;height:14px;border-radius:7px}.row span:last-child{text-align:right;font-weight:700}
ul{list-style:none}.good li{padding:7px 0 7px 24px;position:relative}.good li:before{content:"";position:absolute;left:0;top:13px;width:11px;height:11px;border-radius:50%;background:#2F8F55}
section.c{break-inside:avoid;padding:14px 0;border-top:1px solid #D5E0E6}section.c h3{display:flex;justify-content:space-between;font-size:16px}section.c p{color:#3E5868}section.c p b{color:#093350}
.idea{break-inside:avoid;padding:14px 18px;margin:10px 0;background:#EEF6E8;border-radius:14px}.idea small{display:block;margin-top:6px;font-size:14px;color:#1C6B47;font-weight:700}
table{width:100%;border-collapse:collapse;font-size:13px}td{padding:8px 10px 8px 0;border-top:1px solid #D5E0E6;vertical-align:top}td:first-child{font-weight:700;width:29%}td:nth-child(2){width:30%}footer{margin-top:28px;font-size:13px;color:#4B6677}
@media(max-width:560px){.row{grid-template-columns:104px 1fr 44px}main{padding:28px 18px}h1{font-size:27px}}@media print{main{padding:0}@page{margin:16mm}}
</style></head><body><main>
<header><b>GreenPrint</b><span>${esc(date)}${place ? `<br>${esc(place)}` : ""}</span></header>
<h1>${esc(headline(state, result))}</h1><p>${esc(meaning(result))}</p>
<div class="big"><b>${result.tonnes.toFixed(1)}</b><span>tonnes of CO₂ equivalent in a year, most likely between ${result.low.toFixed(1)} and ${result.high.toFixed(1)}.<br>Picture ${esc(picture(result.kg))}, or what about ${trees(result.kg)} grown trees take in over a year.</span></div>
${scale.map(([l, v, c]) => `<div class="row"><span>${l}</span><i style="width:${(v / max) * 100}%;background:${c}"></i><span>${v.toFixed(1)}</span></div>`).join("")}
${good.length ? `<h2>What you’re already doing well</h2><ul class="good">${good.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>` : ""}
<h2>Where it comes from</h2>
${result.categories.map((c) => `<section class="c"><h3><span>${c.label}</span><span>${kgText(c.kg)}, ${c.share}%</span></h3>${result.lines.filter((l) => l.category === c.category).sort((x, y) => y.kg - x.kg).map((l) => `<p><b>${esc(l.label)}, ${kgText(l.shown ?? l.kg)}.</b> ${esc(explain(l, state))}</p>`).join("")}</section>`).join("")}
<h2>${promised ? `Your promises, down to ${after.tonnes.toFixed(1)} tonnes` : "Ideas that fit your life"}</h2>
${ideas.map((a) => `<div class="idea"><b>${esc(a.title)}</b><p>${esc(a.why)}</p><p><b>First step:</b> ${esc(a.first)}</p><small>${WHEN[a.when]}. ${esc(a.good ?? `Takes off about ${kgText(a.kg)} a year`)}.</small></div>`).join("")}
<h2>How we worked it out</h2>
<p style="margin-bottom:12px">Light, generator fuel and cooking are divided between the people in your home. Travel, food and shopping are counted as yours alone. Each answer stands for the middle of its range, so read the total as a good estimate, not an exact measurement. It leaves out public services, building your home, water, and the making and moving of fuel before it reaches you.</p>
<table>${METHOD.map(([a, v, src]) => `<tr><td>${a}</td><td>${v}</td><td>${src}</td></tr>`).join("")}</table>
<footer>carbon-calculator.feexet.com. Factors version ${FACTORS.version}, checked ${FACTORS.updatedAt}. For company reporting, use the GHG Protocol standard instead.</footer>
</main></body></html>`;
}

export function openReport(state: GreenPrintState, result: Result, ideas: Advice[], promised: boolean): void {
  const date = new Date().toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });
  const html = reportHtml(state, result, ideas, promised, date), win = window.open("", "_blank");
  if (!win) {
    // The browser blocked the new window, which is common inside WhatsApp and Instagram. Save the report as a file instead.
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = "my-greenprint-report.html"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return;
  }
  win.document.write(html);
  win.document.close();
  setTimeout(() => win.print(), 400);
}
