"use client";
import { useState } from "react";
import { api } from "@/lib/api-client";

export default function BillingButton({ kind, label }: { kind: "checkout" | "portal"; label: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function go() {
    setBusy(true); setErr("");
    try {
      const { url } = await api<{ url: string }>(`/api/billing/${kind}`, { method: "POST" });
      window.location.href = url;
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  }
  return (
    <div>
      <button onClick={go} disabled={busy}
        className={kind === "checkout" ? "rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white disabled:opacity-50" : "rounded-lg border px-4 py-2 font-medium disabled:opacity-50"}>
        {busy ? "Redirection…" : label}
      </button>
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
    </div>
  );
}
