"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toBlob } from "html-to-image";
import { World } from "@/components/world/World";
import type { Action } from "@/content/actions";
import type { GreenPrintState, Result } from "@/store/state";

export const SITE = "carbon-calculator.feexet.com";

/** A picture of the person's own compound, sized for WhatsApp. */
export function ShareCard({ state, result, promises, after, onClose }: { state: GreenPrintState; result: Result; promises: Action[]; after: number; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), card = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { const d = box.current; d?.showModal(); return () => d?.close(); }, []);

  const text = promises.length
    ? `My carbon footprint is ${result.totalTonnesCo2PerYear} tonnes a year. I’m bringing it down to ${after.toFixed(1)} by:\n${promises.map((p) => `- ${p.title}`).join("\n")}\n\nWhat does your day leave behind? https://${SITE}`
    : `My carbon footprint is ${result.totalTonnesCo2PerYear} tonnes a year. What does your day leave behind? https://${SITE}`;

  const sharePicture = async () => {
    setMsg("Making your picture");
    try {
      const blob = card.current && (await toBlob(card.current, { pixelRatio: 3 }));
      if (!blob) throw new Error("no image");
      const file = new File([blob], "my-greenprint.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text }); setMsg(""); return; }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setMsg("Picture saved to your downloads.");
    } catch (e) {
      setMsg(e instanceof Error && e.name === "AbortError" ? "" : "This browser couldn’t make the picture. Take a screenshot, or copy the message.");
    }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(text); setMsg("Message copied."); } catch { setMsg("Copying is blocked in this browser."); } };

  return createPortal(
    <dialog ref={box} className="gp-share" onClose={onClose} onClick={(e) => e.target === box.current && onClose()} aria-label="Share my GreenPrint">
      <div ref={card} className="gp-card">
        <div className="gp-card-world"><World place="result" state={state} promises={promises.map((p) => p.id)} haze={Math.min(0.6, after / 6)} compact still /></div>
        <div className="gp-card-text">
          <p>{state.profile.firstName}’s compound{state.profile.state ? `, ${state.profile.state}` : ""}</p>
          <b>{promises.length ? `${result.totalTonnesCo2PerYear.toFixed(1)} to ${after.toFixed(1)}` : result.totalTonnesCo2PerYear.toFixed(1)}</b>
          <p>tonnes of CO₂ a year{promises.length ? `, with ${promises.length} ${promises.length === 1 ? "promise" : "promises"}` : ""}</p>
          <small>What does your day leave behind?<br />{SITE}</small>
        </div>
      </div>
      <button type="button" className="gp-btn gp-wide" onClick={sharePicture}>Share picture</button>
      <div className="gp-foot"><button type="button" className="gp-link" onClick={copy}>Copy message</button><button type="button" className="gp-link" onClick={onClose}>Close</button></div>
      <p className="gp-small" role="status">{msg}</p>
    </dialog>, document.body);
}
