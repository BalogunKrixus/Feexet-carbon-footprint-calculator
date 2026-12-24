import type { About } from "@/config/sharing";

export type NigerianState = string;

export interface PowerAnswers {
  gridHoursPerDay: "almost-none" | "a-few" | "half-day" | "most-day";
  hasGenerator: boolean;
  generatorType: "none" | "small-petrol" | "mid-petrol" | "large-diesel";
  generatorFuelPerWeek: "little" | "a-few" | "jerry-can" | "two-cans" | "drum";
  hasSolarOrInverter: boolean;
  /** How much of the home the panels run. 0 with `hasSolarOrInverter` means an inverter and battery with no panels. */
  solarCoveragePercent: 0 | 25 | 50 | 75;
  /** No longer asked. Kept so older saved answers still load. */
  hasBorehole?: boolean;
  cooling: "fans" | "one-ac" | "several-ac";
}

export interface TransportAnswers {
  mainMode: "own-car" | "ride-hail" | "danfo-brt" | "keke" | "okada" | "walk";
  carFuelPerWeek: "light" | "some" | "moderate" | "heavy" | null;
  /** How many people the car usually carries. Only asked of drivers. */
  carShare?: "alone" | "two" | "full";
  /** Total distance on a normal day. Only asked of people who ride. */
  dailyDistance?: "short" | "medium" | "long";
  interstateFrequency: "never" | "sometimes" | "often";
  flightsPerYear: "none" | "one" | "two" | "several";
  flightDestination?: "nigeria" | "africa" | "beyond";
}

export interface CookingAnswers {
  mainFuel: "gas-lpg" | "kerosene" | "charcoal" | "firewood" | "electric";
  secondaryFuels: Array<"gas-lpg" | "kerosene" | "charcoal" | "firewood" | "electric">;
  refillFrequency: "rarely" | "monthly" | "fortnightly" | "weekly";
  refillSize: "small" | "medium" | "large";
}

export interface FoodAnswers {
  redMeatFrequency: "rarely" | "few-week" | "most-days";
  foodOrigin: "mostly-local" | "mixed" | "mostly-imported";
  eatingOutFrequency: "rarely" | "sometimes" | "often";
}

export interface GoodsAnswers {
  electronicsPerYear: "none" | "one-two" | "several";
  clothingSource: "mostly-new" | "mix" | "mostly-secondhand";
}

export interface WasteAnswers {
  disposalMethod: "collected" | "dumped" | "burned" | "sorted";
}

export type HomeType = "room" | "flat" | "bungalow" | "duplex";
export type CategoryId = "power" | "transport" | "cooking" | "food" | "goods" | "waste";

/** One source of emissions for one person for one year, small enough to explain and to act on. */
export interface Line { id: string; category: CategoryId; label: string; kg: number; /** Whole kilograms, rounded so all lines add up to the total. */ shown?: number }

export interface CategoryResult { category: CategoryId; label: string; kg: number; share: number }

export interface Result {
  kg: number;
  tonnes: number;
  /** The likely range, in tonnes. */
  low: number;
  high: number;
  /** Largest first. */
  categories: CategoryResult[];
  lines: Line[];
}

export type Kept = "yes" | "partly" | "no";

export interface GreenPrintState {
  schemaVersion: number;
  currentStep: string;
  profile: {
    firstName: string;
    state: string;
    city: string;
    householdSize: number;
    homeType?: HomeType;
  };
  answers: {
    power?: PowerAnswers;
    transport?: TransportAnswers;
    cooking?: CookingAnswers;
    food?: FoodAnswers;
    goods?: GoodsAnswers;
    waste?: WasteAnswers;
  };
  result?: Result;
  plan: {
    addedActions: string[];
    /** When the first promise was made, in ms. The 30-day check-in counts from here. */
    since?: number;
    checkIn?: Record<string, Kept>;
  };
  share: {
    consent?: "yes" | "no";
    /** The wording they said yes to. Nothing is sent under wording they have not seen. */
    version?: string;
    /** Random, made on this device. The only thing that can change or delete what was shared. */
    key?: string;
    /** Keys from earlier runs, so those can still be deleted. */
    past: string[];
    about: About;
    /** As typed. Only sent once it reads as a phone number or email. */
    contact?: string;
  };
}

export const defaultState: GreenPrintState = {
  schemaVersion: 2,
  currentStep: "welcome",
  profile: {
    firstName: "",
    state: "",
    city: "",
    householdSize: 1,
  },
  answers: {},
  result: undefined,
  plan: {
    addedActions: [],
  },
  share: { past: [], about: {} },
};
