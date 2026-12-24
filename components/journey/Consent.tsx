"use client";

import { useState } from "react";
import { AGES, AREAS, CONSENT_VERSION, GENDERS, type About } from "@/config/sharing";
import { tidyContact } from "@/lib/contact";
import { useStore } from "@/store/store";
import { Talk } from "./Journey";
import { forgetShared } from "./sync";

const AREA = { city: "A big city", town: "A town", village: "A village" }, GENDER = { female: "Female", male: "Male" };

function Pick<K extends keyof About>({ k, label, options }: { k: K; label: string; options: [NonNullable<About[K]>, string][] }) {
  const value = useStore((s) => s.share.about[k]), set = useStore((s) => s.setAbout);
  return (
    <label className="gp-pick"><span>{label}</span>
      <select value={value ?? ""} onChange={(e) => set({ [k]: e.target.value || undefined })}><option value="">Rather not say</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  );
}

/** Asked once, plainly, before the result. The result is the same whichever they choose. */
export function Consent({ onNext }: { onNext: () => void }) {
  const consent = useStore((s) => s.share.consent), current = useStore((s) => s.share.version === CONSENT_VERSION), choose = useStore((s) => s.setConsent), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const contact = useStore((s) => s.share.contact) ?? "", setContact = useStore((s) => s.setContact), [odd, setOdd] = useState(false);
  const done = () => { if (contact.trim() && !tidyContact(contact)) setOdd(true); else onNext(); };
  const no = async () => {
    // Changing a yes to a no also removes what was sent.
    setBusy(true); setFailed(false);
    const gone = consent !== "yes" || (await forgetShared());
    setBusy(false);
    if (gone) { choose("no"); onNext(); } else setFailed(true);
  };
  if (consent === "yes" && current) return (
    <div>
      <Talk title="Thank you! A little about you?"><p>It shows who is affected most. Skip anything you like.</p></Talk>
      <div className="gp-do">
        <div className="gp-picks">
          <Pick k="area" label="I live in" options={AREAS.map((x) => [x, AREA[x]])} />
          <Pick k="age" label="My age" options={AGES.map((x) => [x, x])} />
          <Pick k="gender" label="I am" options={GENDERS.map((x) => [x, GENDER[x]])} />
          <input className="gp-input" aria-label="Phone number or email, optional" aria-describedby="contact-why" aria-invalid={odd} autoComplete="off" inputMode="email" autoCapitalize="none" spellCheck={false} maxLength={120} placeholder="Phone or email (optional)" value={contact} onChange={(e) => { setContact(e.target.value); setOdd(false); }} onKeyDown={(e) => { if (e.key === "Enter") done(); }} />
        </div>
        <p id="contact-why" className="gp-small" role={odd ? "alert" : undefined}>{odd ? "That doesn’t look like a phone number or email. Correct it, or leave it empty." : "Leave one only if Feexet, or a partner checking our numbers, may contact you to confirm you took part."}</p>
        <button type="button" className="gp-btn" onClick={done}>Add everything up</button>
        <button type="button" className="gp-link gp-undo" disabled={busy} onClick={no}>I’ve changed my mind, don’t share</button>
        {failed && <p className="gp-small" role="alert">I couldn’t remove what you shared earlier. Check your network and try again.</p>}
      </div>
    </div>
  );
  return (
    <div>
      <Talk title="Can your answers help Nigeria?"><p>Feexet adds them to everyone else’s and uses the totals to push for better light, cooking, transport and waste. To prove real people took part, we may show partners a list of first names and states, never with your answers. You can delete it all any time.</p></Talk>
      <div className="gp-do">
        <button type="button" className="gp-btn" onClick={() => choose("yes")}>Yes, share. I’m 18 or older</button>
        <button type="button" className="gp-btn gp-keep" disabled={busy} onClick={no}>No, keep them on my device</button>
        <p className="gp-small">You get the same result either way. <a href="/privacy" target="_blank">What we keep</a></p>
      </div>
    </div>
  );
}
