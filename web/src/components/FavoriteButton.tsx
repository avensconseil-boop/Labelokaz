"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";

export default function FavoriteButton({ listingId, initial }: { listingId: string; initial: boolean }) {
  const [fav, setFav] = useState(initial);
  const router = useRouter();
  async function toggle() {
    try {
      if (fav) await api(`/api/favorites/${listingId}`, { method: "DELETE" });
      else await api("/api/favorites", { method: "POST", body: { listingId } });
      setFav(!fav);
    } catch { router.push("/connexion"); }
  }
  return (
    <button onClick={toggle} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">
      {fav ? "♥ Sauvegardée" : "♡ Sauvegarder"}
    </button>
  );
}
