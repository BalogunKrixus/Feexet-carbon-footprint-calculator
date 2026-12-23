"use client";

import dynamic from "next/dynamic";

function AppLoader() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#0E8FA3",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            width: 40,
            height: 40,
            border: "2px solid rgba(255,255,255,0.3)",
            borderTop: "2px solid #FFF0B8",
            borderRadius: "50%",
            margin: "0 auto 16px",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <p
          style={{
            color: "#fff",
            fontSize: 13,
            fontFamily: "system-ui, sans-serif",
            letterSpacing: "0.05em",
          }}
        >
          Loading GreenPrint…
        </p>
      </div>
    </div>
  );
}

const Journey = dynamic(
  () => import("@/components/journey/Journey").then((m) => m.Journey),
  { ssr: false, loading: () => <AppLoader /> }
);

export function ClientWrapper() {
  return <Journey />;
}
