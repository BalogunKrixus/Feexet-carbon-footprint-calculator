"use client";

import { useEffect, useState } from "react";
import { forgetShared } from "@/components/journey/sync";
import { useStore } from "@/store/store";

export function DeleteShared() {
  const [ready, setReady] = useState(false), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const has = useStore((s) => s.share.consent === "yes" || s.share.past.length > 0);
  useEffect(() => { Promise.resolve(useStore.persist.rehydrate()).then(() => setReady(true)); }, []);
  if (!ready) return null;
  return (
    <>
      {has ? <button type="button" disabled={busy} onClick={async () => { setBusy(true); setMsg((await forgetShared()) ? "Done. Everything shared from this device is deleted." : "That didn’t work. Check your network and try again."); setBusy(false); }}>Delete what I shared</button>
        : !msg && <p>Nothing has been shared from this device.</p>}
      <p role="status">{msg}</p>
    </>
  );
}
