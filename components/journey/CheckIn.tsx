"use client";

import { useState } from "react";
import type { GreenPrintState, Kept, Result } from "@/store/state";
import { adviceFor, withPromises } from "@/engine/recommend";
import { SITE } from "./ShareCard";

const DAY = 86_400_000;
export const isDue = (s: GreenPrintState, now = Date.now()) => s.plan.addedActions.length > 0 && !!s.plan.since && now - s.plan.since >= 30 * DAY;

/** A calendar event 30 days out, so people come back without giving us an email or a phone number. */
export function reminderFile(name: string, titles: string[], now = new Date()): string {
  const d = (t: number) => new Date(t).toISOString().slice(0, 10).replace(/-/g, ""), esc = (x: string) => x.replace(/[\\;,]/g, "\\$&");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Feexet//GreenPrint//EN", "BEGIN:VEVENT", `UID:${now.getTime()}@${SITE}`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`,
    `DTSTART;VALUE=DATE:${d(now.getTime() + 30 * DAY)}`, `DTEND;VALUE=DATE:${d(now.getTime() + 31 * DAY)}`, "SUMMARY:How are your GreenPrint promises going?",
    `DESCRIPTION:${esc(`${name}, you promised to: ${titles.join("; ")}. Tell us how it went`)}\\nhttps://${SITE}`, `URL:https://${SITE}`, "BEGIN:VALARM", "TRIGGER:PT9H", "ACTION:DISPLAY", "DESCRIPTION:GreenPrint check-in", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
export function saveReminder(name: string, titles: string[]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([reminderFile(name, titles)], { type: "text/calendar" }));
  a.download = "greenprint-check-in.ics"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

const ANSWERS: [Kept, string][] = [["yes", "Yes"], ["partly", "Sometimes"], ["no", "Not yet"]];

/** 30 days on: how did the promises go? No marks, only a next step. */
export function CheckInPanel({ state, result, onDone, onAnswer }: { state: GreenPrintState; result: Result; onAnswer: (k: Kept) => void; onDone: (a: Record<string, Kept>) => void }) {
  const mine = adviceFor(state, result).filter((a) => state.plan.addedActions.includes(a.id));
  const [got, setGot] = useState<Record<string, Kept>>({});
  const all = mine.every((a) => got[a.id]), kept = mine.filter((a) => got[a.id] === "yes" || got[a.id] === "partly");
  const now = withPromises(state, result, mine.filter((a) => got[a.id] === "yes").map((a) => a.id)).tonnes;
  return (
    <div className="gp-sheet">
      <h2 tabIndex={-1}>{state.profile.firstName}! You came back. How did it go?</h2>
      <p className="gp-lead">Be honest. Only you and I can see this.</p>
      <ul className="gp-check">
        {mine.map((a) => (
          <li key={a.id}><b id={`c-${a.id}`}>{a.title}</b>
            <div className="gp-chips" role="radiogroup" aria-labelledby={`c-${a.id}`}>{ANSWERS.map(([v, l]) => <button type="button" role="radio" key={v} aria-checked={got[a.id] === v} data-on={got[a.id] === v || undefined} onClick={() => { setGot({ ...got, [a.id]: v }); onAnswer(v); }}>{l}</button>)}</div>
            {got[a.id] === "no" && <p>Start smaller: {a.first}</p>}
          </li>
        ))}
      </ul>
      {all && <p className="gp-lead" role="status">{kept.length === 0 ? "That’s all right. Pick the easiest one and give it one week." : now < result.tonnes ? `Living like this for a year takes you from ${result.tonnes.toFixed(1)} to about ${now.toFixed(1)} tonnes. Keep going.` : "Good start. Doing it sometimes is how it becomes always."}</p>}
      <button type="button" className="gp-btn" disabled={!all} onClick={() => onDone(got)}>Plan my next 30 days</button>
    </div>
  );
}
