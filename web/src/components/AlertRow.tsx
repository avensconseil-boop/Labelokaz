"use client";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";

export default function DeleteAlert({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button onClick={async () => { await api(`/api/alerts/${id}`, { method: "DELETE" }); router.refresh(); }} className="text-sm text-red-600">
      Supprimer
    </button>
  );
}
