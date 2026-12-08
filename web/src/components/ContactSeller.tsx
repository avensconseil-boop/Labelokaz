"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";

export default function ContactSeller({ listingId, loggedIn }: { listingId: string; loggedIn: boolean }) {
  const router = useRouter();
  const [body, setBody] = useState("Bonjour, votre véhicule est-il toujours disponible ?");
  const [err, setErr] = useState("");
  if (!loggedIn)
    return <a href="/connexion" className="block rounded-lg bg-sky-700 py-2 text-center font-semibold text-white">Se connecter pour contacter</a>;
  async function send() {
    try {
      const { id } = await api<{ id: string }>("/api/conversations", { method: "POST", body: { listingId, body } });
      router.push(`/messages/${id}`);
    } catch (e) { setErr((e as Error).message); }
  }
  return (
    <div className="space-y-2">
      <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} className="w-full rounded-lg border p-2 text-sm" />
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button onClick={send} className="w-full rounded-lg bg-sky-700 py-2 font-semibold text-white hover:bg-sky-800">Envoyer un message</button>
    </div>
  );
}
