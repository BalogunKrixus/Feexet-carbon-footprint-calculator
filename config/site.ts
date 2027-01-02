import type { Metadata } from "next";
import type { Sprite } from "@/components/guide/cast";

export const SITE = "https://carbon-calculator.feexet.com";

/** Every page search engines should find. The sitemap, menus and links between pages all read this list. */
export interface Page { path: string; /** What people see in Google. */ title: string; /** The heading on the page. */ name: string; /** One line for cards and menus. */ short: string; description: string; updated: string; art: Sprite; sky: string }
export const HOME = {
  title: "Carbon Footprint Calculator for Nigeria | GreenPrint by Feexet",
  description: "Free carbon footprint calculator made for Nigeria. Count your generator, cooking gas, danfo, car, food and light in about 4 minutes. No sign-up.",
  updated: "2027-01-02",
};
export const PAGES = [
  { path: "/how-it-works", title: "How to Calculate Your Carbon Footprint in Nigeria", name: "How to calculate your carbon footprint in Nigeria", short: "The sum, every figure we use, and where each one comes from.", description: "Work out your carbon footprint step by step, with emission factors for petrol, diesel, cooking gas, firewood, danfo and grid power in Nigeria, and their sources.", updated: "2027-01-02", art: "notes", sky: "#BFE9F2" },
  { path: "/guides/generator-carbon-emissions", title: "Generator Carbon Emissions Calculator (Petrol and Diesel)", name: "How much carbon does your generator produce?", short: "Turn litres of petrol or diesel into kilograms of CO2.", description: "Calculate the CO2 from a petrol or diesel generator. One litre of petrol gives about 2.31 kg and diesel 2.70 kg. Includes a free calculator and tables for Nigeria.", updated: "2027-01-02", art: "noise", sky: "#FFCB4F" },
  { path: "/guides/cooking-gas-carbon-footprint", title: "Cooking Gas vs Kerosene, Charcoal and Firewood: Carbon Footprint", name: "Cooking gas, kerosene, charcoal or firewood: which has the smallest footprint?", short: "Compare a year of cooking on each fuel.", description: "See how much carbon a 12.5 kg gas cylinder gives off, and how cooking gas compares with kerosene, charcoal, firewood and electric cooking in a Nigerian home.", updated: "2027-01-02", art: "stir", sky: "#FFB3A1" },
  { path: "/guides/transport-carbon-emissions", title: "Car, Danfo, Keke, Okada or Bolt: Transport Carbon Emissions", name: "Car, danfo, keke, okada or Bolt: what does each trip emit?", short: "Compare the carbon in each way of getting around.", description: "Compare the carbon emissions of a private car, danfo, BRT, keke, okada, Bolt and flights in Nigeria, per kilometre and per year, with a free trip calculator.", updated: "2027-01-02", art: "danfo", sky: "#9FD8F7" },
  { path: "/guides/electricity-carbon-footprint", title: "Electricity Carbon Footprint in Nigeria: kWh to CO2 Calculator", name: "What is the carbon footprint of electricity in Nigeria?", short: "Turn the units on your meter into kilograms of CO2.", description: "Convert electricity units (kWh) to CO2 in Nigeria. Each unit used at home gives about 0.46 kg. Includes a free calculator, a table and how we got the figure.", updated: "2027-01-02", art: "lantern", sky: "#C9B8F5" },
  { path: "/guides/nigeria-carbon-footprint", title: "Average Carbon Footprint in Nigeria per Person", name: "What is the average carbon footprint in Nigeria?", short: "How Nigeria compares with Africa and the world.", description: "Nigeria emits about 1.7 tonnes of greenhouse gases per person a year, against 3.2 for Africa and 6.7 for the world. See what the figure covers and how you compare.", updated: "2027-01-02", art: "proud", sky: "#BFE9F2" },
  { path: "/guides/africa-carbon-footprint", title: "Carbon Footprint by African Country, per Person (Full List)", name: "Carbon footprint of every African country, per person", short: "All 54 countries, ranked, with the source.", description: "Greenhouse gas emissions per person for all 54 African countries in 2024, ranked from highest to lowest, including Nigeria, South Africa, Kenya, Ghana and Egypt.", updated: "2027-01-02", art: "globe", sky: "#9ADFE2" },
] as const satisfies readonly Page[];
export type Path = (typeof PAGES)[number]["path"];
export const pageAt = (path: Path): Page => PAGES.find((p) => p.path === path)!;
export const GUIDES: readonly Page[] = PAGES.filter((p) => p.path.startsWith("/guides/"));

const images = [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "GreenPrint, the carbon footprint calculator for Nigeria" }];
/** Title, description, the page's one true address, and how it looks when shared. */
export const meta = (path: string, title: string, description: string, type: "website" | "article" = "article"): Metadata => ({
  title: { absolute: title.includes("GreenPrint") ? title : `${title} | GreenPrint` }, description, alternates: { canonical: path },
  openGraph: { type, siteName: "GreenPrint by Feexet", locale: "en_NG", url: path, title, description, images }, twitter: { card: "summary_large_image", title, description, images },
});
export const metaOf = (path: Path) => { const p = pageAt(path); return meta(p.path, p.title, p.description); };
