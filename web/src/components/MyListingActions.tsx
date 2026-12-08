"use client";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";

export default function MyListingActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const act = async (init: Omit<RequestInit, "body"> & { body?: object }) => {
    try { await api(`/api/listings/${id}`, init); router.refresh(); } catch (e) { window.alert((e as Error).message); }
  };
  return (
    <div className="flex gap-2 text-sm">
      <a href={`/annonces/${id}/modifier`} className="rounded border px-2 py-1">Modifier</a>
      {status === "active" ? (
        <button onClick={() => act({ method: "PATCH", body: { status: "sold" } })} className="rounded border px-2 py-1">Marquer vendue</button>
      ) : (
        <button onClick={() => act({ method: "PATCH", body: { status: "active" } })} className="rounded border px-2 py-1">Réactiver</button>
      )}
      <button onClick={() => confirm("Supprimer cette annonce ?") && act({ method: "DELETE" })} className="rounded border border-red-300 px-2 py-1 text-red-600">Supprimer</button>
    </div>
  );
}
