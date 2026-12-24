"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toBlob } from "html-to-image";
import { Stage } from "@/components/guide/Stage";
import { FACTORS } from "@/config/factors";
import { NAME } from "@/components/guide/cast";
import type { Advice } from "@/engine/recommend";
import type { GreenPrintState, Result } from "@/store/state";

export const SITE = "carbon-calculator.feexet.com";

/** Him, their cloud and their number, sized for WhatsApp. */
export function ShareCard({ state, result, promises, after: now, onClose }: { state: GreenPrintState; result: Result; promises: Advice[]; after: Result; onClose: () => void }) {
  const after = now.tonnes, box = useRef<HTMLDialogElement>(null), card = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { const d = box.current; d?.showModal(); return () => d?.close(); }, []);

  const text = promises.length
    ? `My carbon footprint is ${result.tonnes.toFixed(1)} tonnes a year. I’m bringing it down to ${after.toFixed(1)} by:\n${promises.map((p) => `- ${p.title}`).join("\n")}\n\nWhat’s yours? https://${SITE}`
    : `My carbon footprint is ${result.tonnes.toFixed(1)} tonnes a year. What’s yours? https://${SITE}`;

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
        <div className="gp-card-world"><Stage still place="result" act={{ pose: after > FACTORS.benchmarks.target2030 ? "strain" : "lift" }} cloud={Math.min(1, Math.sqrt(now.kg / 9000))} label={`${NAME} carrying a cloud of ${after.toFixed(1)} tonnes`} /></div>
        <div className="gp-card-text">
          <p>{state.profile.firstName}’s GreenPrint{state.profile.state ? `, ${state.profile.state}` : ""}</p>
          <b>{promises.length ? `${result.tonnes.toFixed(1)} to ${after.toFixed(1)}` : result.tonnes.toFixed(1)}</b>
          <p>tonnes of carbon a year{promises.length ? `, with ${promises.length} ${promises.length === 1 ? "promise" : "promises"}` : ""}</p>
          <small>What’s yours? Find out at<br />{SITE}<br />Built by Feexet</small>
        </div>
      </div>
      <button type="button" className="gp-btn" onClick={sharePicture}>Share picture</button>
      <div className="gp-foot"><button type="button" className="gp-link" onClick={copy}>Copy message</button><button type="button" className="gp-link" onClick={onClose}>Close</button></div>
      <p className="gp-small" role="status">{msg}</p>
    </dialog>, document.body);
}
