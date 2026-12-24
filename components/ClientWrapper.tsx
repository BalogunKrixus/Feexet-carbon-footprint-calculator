"use client";

import dynamic from "next/dynamic";

function AppLoader() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#FFCB4F",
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
            border: "3px solid rgba(11,46,69,0.2)",
            borderTop: "3px solid #0B2E45",
            borderRadius: "50%",
            margin: "0 auto 16px",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <p
          style={{
            color: "#0B2E45",
            fontSize: 15,
            fontFamily: "system-ui, sans-serif",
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
