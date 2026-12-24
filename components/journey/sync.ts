"use client";

import { useEffect, useRef } from "react";
import { CONSENT_VERSION, type Milestone } from "@/config/sharing";
import type { GreenPrintState } from "@/store/state";
import { useStore } from "@/store/store";
import type { Step } from "./flow";

const SENT = "greenprint-sent";
const read = (area: "localStorage" | "sessionStorage", k: string) => { try { return window[area].getItem(k) ?? undefined; } catch { return undefined; } };
const source = () => read("sessionStorage", "gp-source");

/** What leaves the device after a yes. Typed names can hold anything, so the server tidies them. */
export function payload(s: GreenPrintState): string | undefined {
  const { firstName, state, householdSize, homeType } = s.profile;
  if (s.share.consent !== "yes" || s.share.version !== CONSENT_VERSION || !s.share.key || !s.result || !homeType) return undefined;
  return JSON.stringify({ key: s.share.key, consent: CONSENT_VERSION, source: source(), about: s.share.about, contact: s.share.contact, profile: { firstName, state, householdSize, homeType }, answers: s.answers, promises: s.plan.addedActions, checkIn: s.plan.checkIn });
}

/** Someone who finished before sharing existed, or agreed to older wording, has never been asked. A no is an answer, so they are left alone. */
export const needsAsking = (s: GreenPrintState) => !!s.result && s.share.consent !== "no" && !(s.share.consent === "yes" && s.share.version === CONSENT_VERSION);

const RETRY = [3_000, 15_000, 60_000];
/** Keeps the shared copy up to date. The first copy goes at once, even while the result is still being added up. Later changes wait a moment
 * so several go together, and leaving the page sends whatever is waiting. A dropped network is tried again, then again when the app is next opened. */
export function useSharing(ready: boolean, step: Step) {
  const s = useStore(), body = ready && step.place === "result" ? payload(s) : undefined;
  useEffect(() => {
    if (!body || read("localStorage", SENT) === body) return;
    let timer: ReturnType<typeof setTimeout> | undefined, tries = 0, over = false, busy = false;
    const send = async () => {
      if (over || busy) return;
      clearTimeout(timer); busy = true;
      let again = true;
      try {
        const r = await fetch("/api/responses", { method: "PUT", body, keepalive: true, headers: { "Content-Type": "application/json" } });
        // Refused answers will be refused again. Anything else may work next time.
        if (r.ok) { localStorage.setItem(SENT, body); again = false; } else if (r.status === 400 || r.status === 413) again = false;
      } catch { /* Offline. The answers are still on the device. */ }
      busy = false;
      if (!again) over = true; else if (!over && tries < RETRY.length) timer = setTimeout(send, RETRY[tries++]);
    };
    const leaving = () => { if (document.visibilityState === "hidden") void send(); };
    timer = setTimeout(send, read("localStorage", SENT) ? 1200 : 0);
    document.addEventListener("visibilitychange", leaving); window.addEventListener("online", send);
    return () => { over = true; clearTimeout(timer); document.removeEventListener("visibilitychange", leaving); window.removeEventListener("online", send); };
  }, [body]);
}

/** Deletes everything this device has shared. */
export async function forgetShared(): Promise<boolean> {
  const { share } = useStore.getState(), keys = [...share.past, ...(share.key ? [share.key] : [])];
  if (!keys.length) return true;
  try {
    const r = await fetch("/api/responses", { method: "DELETE", body: JSON.stringify({ keys: keys.slice(-50) }), headers: { "Content-Type": "application/json" } });
    if (!r.ok) return false;
    localStorage.removeItem(SENT);
    useStore.getState().clearShared();
    return true;
  } catch { return false; }
}

const milestone = (x: Step): Milestone | undefined => (x.kind === "reading" ? undefined : x.kind === "finish" ? "finish" : x.place === "result" ? "result" : x.place === "hello" || x.place === "map" ? "welcome" : x.place);

/** Counts how far this visit got, and nothing else. Browsers that ask not to be tracked are not counted. */
export function useVisit(ready: boolean, step: Step) {
  const visit = useRef<{ id: string; returning: boolean } | undefined>(undefined), at = milestone(step);
  useEffect(() => {
    if (!ready || !at || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl || navigator.doNotTrack === "1") return;
    try {
      visit.current ??= { id: crypto.randomUUID(), returning: step.id !== "welcome" };
      navigator.sendBeacon("/api/visits", JSON.stringify({ ...visit.current, step: at, source: source() }));
    } catch { /* Counting must never get in the way. */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, at]);
}
