/**
 * Greenhouse gases per person in 2024, tonnes of CO2e, counting farming and changes in land and forest.
 * Jones et al. (2025), with population from various sources, processed by Our World in Data (CC BY 4.0). Downloaded 2 January 2027.
 * https://ourworldindata.org/grapher/per-capita-ghg-emissions
 */
export const YEAR = 2024;
export const REGIONS = { africa: 3.1512, world: 6.6691, uk: 5.6449, usa: 17.527, india: 2.9377, china: 9.9393 } as const;
/** All 54 African countries, highest first. */
export const AFRICA: readonly [country: string, tonnes: number][] = [
  ["Central African Republic", 12.8809], ["Libya", 12.869], ["Gabon", 10.7855], ["Botswana", 10.3924],
  ["South Africa", 8.4792], ["Congo (Brazzaville)", 6.6128], ["DR Congo", 6.2293], ["Chad", 6.2026],
  ["Equatorial Guinea", 6.1751], ["Algeria", 5.8985], ["Namibia", 5.8598], ["Seychelles", 5.8567],
  ["Guinea", 5.3224], ["South Sudan", 4.9271], ["Zambia", 4.6462], ["Côte d’Ivoire", 4.4064],
  ["Liberia", 4.3721], ["Mauritius", 4.2775], ["Angola", 4.209], ["Guinea-Bissau", 3.6968],
  ["Tunisia", 3.5463], ["Mauritania", 3.521], ["Eritrea", 2.9469], ["Egypt", 2.8528],
  ["Benin", 2.8304], ["Tanzania", 2.7096], ["Mali", 2.6822], ["Morocco", 2.6745],
  ["Sudan", 2.662], ["Lesotho", 2.6407], ["Burkina Faso", 2.5249], ["Somalia", 2.5172],
  ["Cameroon", 2.2259], ["Niger", 1.9286], ["Madagascar", 1.9237], ["Senegal", 1.914],
  ["Sierra Leone", 1.8848], ["Ethiopia", 1.8714], ["Zimbabwe", 1.8676], ["Djibouti", 1.8086],
  ["Kenya", 1.7628], ["Mozambique", 1.7449], ["Nigeria", 1.6533], ["Cape Verde", 1.608],
  ["Togo", 1.5178], ["Ghana", 1.5106], ["Eswatini", 1.3053], ["São Tomé and Príncipe", 1.2856],
  ["Uganda", 1.2785], ["Comoros", 1.1921], ["Malawi", 1.1547], ["Gambia", 1.0642],
  ["Burundi", 0.6906], ["Rwanda", 0.6815],
];
