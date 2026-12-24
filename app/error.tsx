"use client";

/** Shown if a page breaks, instead of a blank screen. Answers are saved on the device, so trying again picks up where they stopped. */
export default function PageError({ retry }: { error: Error; retry: () => void }) {
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeContent: "center", gap: 14, padding: 24, textAlign: "center", background: "#FFCB4F", color: "#0B2E45" }}>
      <h1 style={{ fontSize: 30, fontWeight: 700 }}>Something went wrong</h1>
      <p>Your answers are still saved on this device.</p>
      <button type="button" onClick={() => retry()} style={{ minHeight: 52, padding: "0 26px", borderRadius: 26, background: "#0B2E45", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Try again</button>
    </main>
  );
}
