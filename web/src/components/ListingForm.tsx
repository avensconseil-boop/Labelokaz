"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";
import { BRANDS, FUELS, GEARBOXES, VEHICLE_TYPES, CRITAIR } from "@/lib/constants";

const input = "w-full rounded-lg border border-slate-300 px-3 py-2";
type Initial = Partial<Record<string, string | number | string[] | null>> & { id?: string; images?: string[] };

export default function ListingForm({ initial }: { initial?: Initial }) {
  const router = useRouter();
  const [brand, setBrand] = useState(String(initial?.brand ?? ""));
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const v = (k: string) => (initial?.[k] == null ? "" : String(initial[k]));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    try {
      const { urls } = await api<{ urls: string[] }>("/api/upload", { method: "POST", body: fd });
      setImages((i) => [...i, ...urls].slice(0, 10));
    } catch (e) { setErr((e as Error).message); }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr("");
    const raw = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const body: Record<string, unknown> = { images };
    for (const [k, val] of Object.entries(raw)) if (k !== "files" && val !== "") body[k] = val;
    try {
      const res = await api<{ id: string }>(initial?.id ? `/api/listings/${initial.id}` : "/api/listings", {
        method: initial?.id ? "PATCH" : "POST", body,
      });
      router.push(`/annonces/${res.id}`);
      router.refresh();
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  }

  const Sel = ({ name, items, label }: { name: string; items: readonly { value: string; label: string }[]; label: string }) => (
    <select name={name} defaultValue={v(name)} required className={input}>
      <option value="">{label}</option>
      {items.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
    </select>
  );

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
      <input name="title" placeholder="Titre de l'annonce" defaultValue={v("title")} required className={input} />
      <div className="grid grid-cols-2 gap-3">
        <select name="brand" value={brand} onChange={(e) => setBrand(e.target.value)} required className={input}>
          <option value="">Marque</option>
          {Object.keys(BRANDS).map((b) => <option key={b}>{b}</option>)}
        </select>
        <select name="model" defaultValue={v("model")} required className={input}>
          <option value="">Modèle</option>
          {(BRANDS[brand] ?? []).map((m) => <option key={m}>{m}</option>)}
        </select>
        <input name="year" type="number" placeholder="Année modèle" defaultValue={v("year")} required className={input} />
        <input name="firstRegistration" type="date" title="1re mise en circulation" defaultValue={v("firstRegistration").slice(0, 10)} className={input} />
        <input name="mileage" type="number" placeholder="Kilométrage" defaultValue={v("mileage")} required className={input} />
        <input name="price" type="number" placeholder="Prix (€)" defaultValue={v("price")} required className={input} />
        {Sel({ name: "fuel", items: FUELS, label: "Carburant" })}
        {Sel({ name: "gearbox", items: GEARBOXES, label: "Boîte de vitesse" })}
        {Sel({ name: "vehicleType", items: VEHICLE_TYPES, label: "Type de véhicule" })}
        <select name="critair" defaultValue={v("critair")} className={input}>
          <option value="">Crit&apos;Air</option>
          {CRITAIR.map((c) => <option key={c} value={c}>{c === "non_classe" ? "Non classé" : `Crit'Air ${c}`}</option>)}
        </select>
        <input name="powerDin" type="number" placeholder="Puissance DIN (ch)" defaultValue={v("powerDin")} className={input} />
        <input name="fiscalPower" type="number" placeholder="Puissance fiscale (CV)" defaultValue={v("fiscalPower")} className={input} />
        <input name="doors" type="number" placeholder="Portes" defaultValue={v("doors")} className={input} />
        <input name="seats" type="number" placeholder="Places" defaultValue={v("seats")} className={input} />
        <input name="color" placeholder="Couleur" defaultValue={v("color")} className={input} />
        <div />
        <input name="city" placeholder="Ville" defaultValue={v("city")} required className={input} />
        <input name="zipcode" placeholder="Code postal" defaultValue={v("zipcode")} required className={input} />
      </div>
      <textarea name="description" rows={6} placeholder="Description (état, entretien, options…)" defaultValue={v("description")} required className={input} />
      <div>
        <p className="mb-2 text-sm font-medium">Photos ({images.length}/10)</p>
        <div className="flex flex-wrap gap-2">
          {images.map((src) => (
            <div key={src} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-20 w-28 rounded object-cover" />
              <button type="button" onClick={() => setImages((i) => i.filter((x) => x !== src))} className="absolute right-1 top-1 rounded bg-white/80 px-1 text-xs">✕</button>
            </div>
          ))}
          <label className="flex h-20 w-28 cursor-pointer items-center justify-center rounded border-2 border-dashed text-sm text-slate-500">
            + Ajouter
            <input type="file" name="files" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
          </label>
        </div>
      </div>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-sky-700 py-3 font-semibold text-white disabled:opacity-50">
        {initial?.id ? "Enregistrer les modifications" : "Publier l'annonce"}
      </button>
    </form>
  );
}
