/**
 * Every number the calculator uses, with where it comes from.
 * Units are kg of CO2 equivalent: CO2, methane and nitrous oxide over 100 years.
 */
export const FACTORS = {
  version: "2.2",
  updatedAt: "2026-12-24",

  emission: {
    // Burning the fuel. IPCC 2006 Guidelines Vol. 2 (69.3 and 74.1 t CO2/TJ, 44.3 and 43.0 TJ/Gg) at typical densities, plus CH4 and N2O.
    petrolPerLitre: 2.31,
    dieselPerLitre: 2.70,
    /** 63.1 t/TJ x 47.3 TJ/Gg = 2.98, plus CH4 and N2O. */
    lpgPerKg: 3.0,
    /** 71.9 t/TJ x 43.8 TJ/Gg = 3.15 per kg, at 0.8 kg per litre. */
    kerosenePerLitre: 2.53,

    /**
     * Wood regrows, so only the share cut faster than it grows back counts as CO2.
     * For Nigeria that share is 39% (MoFuSS, CDM report on updated fNRB values, 2024).
     * Methane and nitrous oxide always count.
     * Wood: 112 t/TJ x 15.6 MJ/kg = 1.747 CO2; CH4 300 and N2O 4 kg/TJ (IPCC Table 2.5).
     */
    firewoodPerKg: 0.83, //  1.747 x 0.39 + 0.0156 x (0.300 x 27 + 0.004 x 273)
    /** 4 kg of wood per kg of charcoal for the CO2 (CDM default), CH4 from the kiln (0.03 kg/kg) and the stove (200 kg/TJ x 29.5 MJ/kg). */
    charcoalPerKg: 3.71, //  4 x 1.747 x 0.39 + 0.03 x 27 + 0.0295 x (0.200 x 27 + 0.001 x 273)

    /** Climate Analytics gives 389 g per kWh generated; adding 15% lost in the wires gives 458 per kWh used at home. */
    gridPerKwh: 0.46,

    // Per person per kilometre. Fuel use and passengers are our assumptions for Nigerian roads, times 2.31 kg a litre.
    /** 9 litres per 100 km, 1.4 passengers, 30% of distance driven empty between trips. */
    ridehailPerKm: 0.193,
    /** 15 litres per 100 km with 14 aboard. */
    danfoPerKm: 0.025,
    /** 3.3 litres per 100 km with 2.5 passengers. */
    kekePerKm: 0.031,
    /** 2.5 litres per 100 km with 1.2 passengers. */
    okadaPerKm: 0.048,
    /** Between a full coach (0.027, UK Government factors) and a seven-seat minibus (0.04). */
    interstatePerKm: 0.035,
    /** Economy class with the extra warming at altitude (UK Government factors 2023, short haul). */
    flightPerKm: 0.183,

    /**
     * A 50 g piece at 40 kg per kg: mid-way between goat and lamb (about 24 to 40) and beef from beef herds (60 and up). Poore and Nemecek 2018.
     * At 50 g, "a few times a week" is 7.8 kg a year and "most days" is 15. An Abuja survey (CIRAD) found homes buying 1.1 kg of beef
     * a week, about 11 kg a person in a home of five, so real eating falls between the two.
     */
    redMeatPerServing: 2.0,
    /**
     * Everything else on the plate for a year. Our estimate, built up in kg from the national food supply: roots and tubers 130, rice 140,
     * maize and wheat 83, oil 75, fruit and vegetables 56, fish, eggs and chicken 63, sugar and beans 28, rounded.
     */
    otherFoodPerYear: 580,

    /** Making and shipping one new garment, and one phone, TV or laptop on average. Published ranges are wide. */
    newGarment: 10,
    newDevice: 80,

    /**
     * Per kg of mixed household waste. IPCC landfill method: food-rich waste, methane rising with the depth of the dump,
     * so a big city dumpsite gives off more than a shallow roadside heap.
     */
    wasteCollected: 1.0,
    wasteDumped: 0.5,
    wasteBurned: 0.4,
    wasteSorted: 0.4,
  },

  /** What each answer means as a quantity: mid-points of the range the person was shown. */
  bands: {
    gridHours: { "almost-none": 1, "a-few": 3.5, "half-day": 8, "most-day": 16 },
    /** Average kW drawn while there is light, before any air conditioner. */
    homeLoadKw: { room: 0.15, flat: 0.35, bungalow: 0.4, duplex: 0.6 },
    /**
     * How much of the grid power a home would have used is replaced by its own panels, by how much of the home they run.
     * Our estimate: less than the coverage itself, because homes lean on the grid whenever there is light.
     */
    solarGridOffset: { 0: 0, 25: 0.15, 50: 0.35, 75: 0.6 },
    /** An inverter with no panels fills its battery from the grid, for use after light goes. Our estimate. */
    inverterGridExtra: 1.12,
    /** Average kW over all the hours there is light. A 1 HP AC draws about 0.45 kW with its motor cycling, and runs for roughly half of those hours. */
    coolingKw: { fans: 0, "one-ac": 0.23, "several-ac": 0.6 },
    /** Most homes sit at the low end: a survey of 104 households found 14.8 litres a month on average (Ze-Gen, 2025). */
    generatorLitresPerWeek: { little: 3, "a-few": 9, "jerry-can": 25, "two-cans": 55, drum: 110 },
    carLitresPerWeek: { light: 7, some: 15, moderate: 28, heavy: 50 },
    carPeople: { alone: 1, two: 2, full: 4 },
    dailyKm: { short: 5, medium: 18, long: 45 },
    travelDaysPerYear: 300,
    interstateReturnTrips: { never: 1, sometimes: 18, often: 45 },
    interstateReturnKm: 700,
    returnFlights: { none: 0, one: 1, two: 2, several: 4 },
    /** Return distance: Lagos to Abuja, Lagos to East Africa or nearer, Lagos to London or Dubai. */
    returnFlightKm: { nigeria: 1100, africa: 4000, beyond: 10500 },
    refillsPerYear: { rarely: 4, monthly: 12, fortnightly: 26, weekly: 52 },
    redMeatServings: { rarely: 12, "few-week": 156, "most-days": 300 },
    /** Food miles are a small part of food emissions, so buying local changes this only slightly. */
    foodOrigin: { "mostly-local": 0.97, mixed: 1, "mostly-imported": 1.1 },
    eatingOut: { rarely: 1, sometimes: 1.05, often: 1.12 },
    clothesPerYear: 10,
    shareBoughtNew: { "mostly-new": 0.9, mix: 0.5, "mostly-secondhand": 0.15 },
    devicesPerYear: { none: 0, "one-two": 1.5, several: 4 },
    /** 0.46 kg a day, the World Bank's average for Sub-Saharan Africa. */
    wasteKgPerYear: 168,
  },

  cooking: {
    /** Size of one refill, in kg (litres for kerosene). */
    refill: {
      "gas-lpg": { small: 6, medium: 12.5, large: 25 },
      kerosene: { small: 3, medium: 5, large: 15 },
      charcoal: { small: 5, medium: 15, large: 35 },
      firewood: { small: 15, medium: 35, large: 70 },
    },
    /** A year of all a household's cooking on one fuel, giving the same useful heat as the 96 kg of gas an average household buys (NBS energy survey 2024). */
    fullYear: { "gas-lpg": 96, kerosene: 158, charcoal: 340, firewood: 1070, electric: 925 },
    /** How much of the cooking a second fuel does. */
    secondShare: 0.25,
  },

  /**
   * How far each source could be from our figure, up or down: the width of the answer's range plus how sure the factor is.
   * Our judgement, following the IPCC practice of combining independent errors as a root sum of squares.
   */
  uncertainty: { grid: 0.4, gen: 0.45, car: 0.35, rides: 0.45, interstate: 0.5, flights: 0.4, "cook-main": 0.35, "red-meat": 0.45, "other-food": 0.3, clothes: 0.5, devices: 0.5, waste: 0.5, other: 0.5 } as Record<string, number>,

  /** Only used to help people picture the total. */
  compare: {
    /** "A mature tree can absorb over 22 kg of CO2 per year on average", European Commission, MapMyTree, 2021. A round guide: it varies a lot by species and age. */
    treeKgPerYear: 22,
  },

  benchmarks: {
    /** All greenhouse gases divided by population, 2024. Our World in Data. */
    nigeria: 1.7,
    /** Average lifestyle footprint. Hot or Cool Institute, 1.5-Degree Lifestyles. */
    world: 4.6,
    /** Lifestyle target for 2030 that keeps warming to 1.5 degrees. Same report. */
    target2030: 2.5,
  },
} as const;
