"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { SORTS } from "@/lib/constants";

export default function SortSelect() {
  const router = useRouter();
  const sp = useSearchParams();
  return (
    <select
      value={sp.get("sort") ?? "recent"}
      onChange={(e) => { const p = new URLSearchParams(sp); p.set("sort", e.target.value); p.delete("page"); router.push(`/?${p}`); }}
      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
    >
      {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
    </select>
  );
}
