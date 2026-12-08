"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";

export default function AlertButton() {
  const sp = useSearchParams();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "ok" | "err">("idle");
  async function save() {
    const filters = Object.fromEntries(sp.entries());
    const name = [sp.get("brand"), sp.get("model"), sp.get("priceMax") && `< ${sp.get("priceMax")} €`].filter(Boolean).join(" ") || "Toutes les voitures";
    try { await api("/api/alerts", { method: "POST", body: { name, filters } }); setState("ok"); }
    catch (e) { if ((e as Error).message.includes("Connexion")) router.push("/connexion"); else setState("err"); }
  }
  return (
    <button onClick={save} disabled={state === "ok"} className="rounded-lg border border-sky-700 px-3 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50">
      {state === "ok" ? "✓ Alerte créée" : state === "err" ? "Erreur, réessayer" : "🔔 Créer une alerte"}
    </button>
  );
}
