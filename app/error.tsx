"use client";
import { useEffect } from "react";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    const k = "mb-auto-reload";
    if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, "1"); window.location.reload(); }
  }, []);
  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h2>M.B.Jewellers</h2>
      <p>Page updated. Please tap below.</p>
      <button onClick={() => { sessionStorage.removeItem("mb-auto-reload"); reset(); }} style={{ padding: "12px 24px", borderRadius: 999 }}>Reload</button>
    </div>
  );
}
