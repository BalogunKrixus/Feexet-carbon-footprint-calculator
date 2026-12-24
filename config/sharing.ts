/** Change this whenever the wording people agree to changes. */
export const CONSENT_VERSION = "2026-12-contact";

/** How far a visit got, in order. The dashboard's drop-off chart reads from this, so only ever add to the end. */
export const MILESTONES = [
  ["welcome", "Opened the app"], ["home", "Gave name and state"], ["kitchen", "Finished home"], ["road", "Finished cooking"],
  ["market", "Finished travel"], ["power", "Finished food and shopping"], ["result", "Saw their result"], ["finish", "Reached the last screen"],
] as const;
export type Milestone = (typeof MILESTONES)[number][0];

/** The same age groups as CleanSweep, so the two can be read side by side. Sharing is for adults, so its "Below 18" group is left out. */
export const AGES = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"] as const;
export const GENDERS = ["female", "male"] as const;
export const AREAS = ["city", "town", "village"] as const;
export interface About { area?: (typeof AREAS)[number]; age?: (typeof AGES)[number]; gender?: (typeof GENDERS)[number] }
