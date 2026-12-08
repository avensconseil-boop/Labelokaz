"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { BRANDS, FUELS, GEARBOXES, VEHICLE_TYPES } from "@/lib/constants";

const input = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

export default function SearchFilters() {
  const router = useRouter();
  const sp = useSearchParams();
  const [brand, setBrand] = useState(sp.get("brand") ?? "");
  const multi = (k: string) => (sp.get(k) ?? "").split(",").filter(Boolean);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const p = new URLSearchParams();
    for (const k of new Set(fd.keys())) {
      const v = fd.getAll(k).map(String).filter(Boolean);
      if (v.length) p.set(k, v.join(","));
    }
    if (sp.get("sort")) p.set("sort", sp.get("sort")!);
    router.push(`/?${p}`);
  }

  const Checks = ({ name, items }: { name: string; items: readonly { value: string; label: string }[] }) => (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
      {items.map((i) => (
        <label key={i.value} className="flex items-center gap-1 text-sm">
          <input type="checkbox" name={name} value={i.value} defaultChecked={multi(name).includes(i.value)} />
          {i.label}
        </label>
      ))}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl bg-white p-4 shadow-sm" key={sp.toString()}>
      <input name="q" placeholder="Rechercher (ex : toit ouvrant)" defaultValue={sp.get("q") ?? ""} className={input} />
      <div className="grid grid-cols-2 gap-2">
        <select name="brand" value={brand} onChange={(e) => setBrand(e.target.value)} className={input}>
          <option value="">Marque</option>
          {Object.keys(BRANDS).map((b) => <option key={b}>{b}</option>)}
        </select>
        <select name="model" defaultValue={sp.get("model") ?? ""} disabled={!brand} className={input}>
          <option value="">Modèle</option>
          {(BRANDS[brand] ?? []).map((m) => <option key={m}>{m}</option>)}
        </select>
      </div>
      {[["Prix (€)", "price"], ["Année", "year"], ["Kilométrage", "km"]].map(([label, k]) => (
        <div key={k}>
          <p className="mb-1 text-sm font-medium">{label}</p>
          <div className="grid grid-cols-2 gap-2">
            <input name={`${k}Min`} type="number" placeholder="Min" defaultValue={sp.get(`${k}Min`) ?? ""} className={input} />
            <input name={`${k}Max`} type="number" placeholder="Max" defaultValue={sp.get(`${k}Max`) ?? ""} className={input} />
          </div>
        </div>
      ))}
      <div><p className="mb-1 text-sm font-medium">Carburant</p>{Checks({ name: "fuel", items: FUELS })}</div>
      <div><p className="mb-1 text-sm font-medium">Boîte de vitesse</p>{Checks({ name: "gearbox", items: GEARBOXES })}</div>
      <div><p className="mb-1 text-sm font-medium">Type de véhicule</p>{Checks({ name: "vehicleType", items: VEHICLE_TYPES })}</div>
      <div className="grid grid-cols-2 gap-2">
        <input name="department" placeholder="Département (ex : 69)" defaultValue={sp.get("department") ?? ""} className={input} />
        <select name="sellerType" defaultValue={sp.get("sellerType") ?? ""} className={input}>
          <option value="">Pro et particuliers</option>
          <option value="particulier">Particuliers</option>
          <option value="pro">Professionnels</option>
        </select>
      </div>
      <div className="flex gap-2">
        <button className="flex-1 rounded-lg bg-sky-700 py-2 font-semibold text-white hover:bg-sky-800">Rechercher</button>
        <button type="button" onClick={() => { setBrand(""); router.push("/"); }} className="rounded-lg border px-3 text-sm">Effacer</button>
      </div>
    </form>
  );
}
