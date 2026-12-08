"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api-client";
import { PRO_PRICE_EUR, PRO_TRIAL_DAYS, PRIVATE_MAX_ACTIVE } from "@/lib/plans";

const input = "w-full rounded-lg border border-slate-300 px-3 py-2";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [type, setType] = useState<"particulier" | "pro">(sp.get("type") === "pro" ? "pro" : "particulier");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr("");
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const body = mode === "login"
      ? { email: fd.email, password: fd.password }
      : {
          accountType: type, email: fd.email, password: fd.password, name: fd.name, phone: fd.phone || undefined,
          ...(type === "pro" && {
            company: { name: fd.companyName, siret: fd.siret, address: fd.address, zipcode: fd.zipcode, city: fd.city, phone: fd.phone, website: fd.website },
          }),
        };
    try {
      await api(`/api/auth/${mode}`, { method: "POST", body });
      router.push(mode === "register" && type === "pro" ? "/pro" : "/");
      router.refresh();
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-6 max-w-md space-y-3 rounded-xl bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">{mode === "login" ? "Connexion" : "Créer un compte"}</h1>
      {mode === "register" && (
        <>
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            {(["particulier", "pro"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setType(t)}
                className={`rounded-md py-2 text-sm font-semibold ${type === t ? "bg-white shadow text-sky-700" : "text-slate-600"}`}>
                {t === "particulier" ? "Particulier" : "Professionnel"}
              </button>
            ))}
          </div>
          <p className="text-sm text-slate-600">
            {type === "particulier"
              ? `Gratuit, jusqu'à ${PRIVATE_MAX_ACTIVE} annonces en ligne.`
              : `Garages, concessions : annonces illimitées pour ${PRO_PRICE_EUR} € HT/mois, ${PRO_TRIAL_DAYS} jours d'essai gratuit.`}
          </p>
          <input name="name" placeholder={type === "pro" ? "Nom du contact" : "Nom ou pseudo"} required className={input} />
        </>
      )}
      <input name="email" type="email" placeholder="Email" required className={input} />
      <input name="password" type="password" placeholder="Mot de passe (8 caractères min.)" required className={input} />
      {mode === "register" && type === "particulier" && <input name="phone" placeholder="Téléphone (facultatif)" className={input} />}
      {mode === "register" && type === "pro" && (
        <fieldset className="space-y-3 border-t pt-3">
          <legend className="text-sm font-semibold">Votre entreprise</legend>
          <input name="companyName" placeholder="Raison sociale" required className={input} />
          <input name="siret" placeholder="SIRET (14 chiffres)" required inputMode="numeric" className={input} />
          <input name="address" placeholder="Adresse" required className={input} />
          <div className="grid grid-cols-[120px_1fr] gap-2">
            <input name="zipcode" placeholder="Code postal" required inputMode="numeric" className={input} />
            <input name="city" placeholder="Ville" required className={input} />
          </div>
          <input name="phone" placeholder="Téléphone" required className={input} />
          <input name="website" placeholder="Site web (facultatif, https://…)" className={input} />
        </fieldset>
      )}
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-sky-700 py-2 font-semibold text-white disabled:opacity-50">
        {mode === "login" ? "Se connecter" : type === "pro" ? "Créer mon compte pro" : "Créer mon compte"}
      </button>
      <p className="text-center text-sm">
        {mode === "login" ? <a href="/inscription" className="text-sky-700">Pas de compte ? S&apos;inscrire</a> : <a href="/connexion" className="text-sky-700">Déjà inscrit ? Se connecter</a>}
      </p>
    </form>
  );
}
