"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  GreenPrintState, defaultState,
  HomeType, Kept, Result,
} from "./state";

type Answers = GreenPrintState["answers"];

interface StoreActions {
  setFirstName: (name: string) => void;
  setLocation: (state: string, city: string) => void;
  setHouseholdSize: (size: number) => void;
  /** Merge one or more answers into a category as they are given. */
  patchAnswers: <K extends keyof Answers>(category: K, patch: Partial<NonNullable<Answers[K]>>) => void;
  setHomeType: (home: HomeType) => void;
  setResult: (result: Result) => void;
  setCurrentStep: (step: string) => void;
  toggleAction: (actionId: string) => void;
  /** Record how each promise went, and start the next 30 days. */
  checkIn: (answers: Record<string, Kept>) => void;
  reset: () => void;
}

export type Store = GreenPrintState & StoreActions;

const safeStorage = createJSONStorage(() => {
  if (typeof window === "undefined") {
    // dummy no-op storage for SSR — skipHydration ensures this is never really used
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };
  }
  return localStorage;
});

export const useStore = create<Store>()(
  persist(
    (set) => ({
      ...defaultState,

      setFirstName: (firstName) =>
        set((s) => ({ profile: { ...s.profile, firstName } })),

      setLocation: (state, city) =>
        set((s) => ({ profile: { ...s.profile, state, city } })),

      setHouseholdSize: (householdSize) =>
        set((s) => ({ profile: { ...s.profile, householdSize } })),

      patchAnswers: (category, patch) =>
        set((s) => ({ answers: { ...s.answers, [category]: { ...s.answers[category], ...patch } } })),

      setHomeType: (homeType) =>
        set((s) => ({ profile: { ...s.profile, homeType } })),

      setResult: (result) => set({ result }),

      setCurrentStep: (currentStep) => set({ currentStep }),

      toggleAction: (actionId) =>
        set((s) => {
          const existing = s.plan.addedActions;
          const updated = existing.includes(actionId)
            ? existing.filter((id) => id !== actionId)
            : [...existing, actionId];
          return { plan: { ...s.plan, addedActions: updated, since: updated.length ? s.plan.since ?? Date.now() : undefined } };
        }),

      checkIn: (checkIn) => set((s) => ({ plan: { ...s.plan, checkIn, since: Date.now() } })),

      reset: () =>
        set({ ...defaultState, rotationSeed: Math.floor(Math.random() * 10000) }),
    }),
    {
      name: "greenprint-state",
      storage: safeStorage,
      skipHydration: true,
      // v4: finer fuel and flight choices and corrected factors. Who you are carries over; the questions are asked again.
      version: 4,
      migrate: (old, from) => ({ ...defaultState, ...(from === 3 && old ? { profile: { ...defaultState.profile, ...(old as GreenPrintState).profile } } : {}) }) as Store,
    }
  )
);
