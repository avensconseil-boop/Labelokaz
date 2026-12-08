"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";

const input = "w-full rounded-lg border border-slate-300 px-3 py-2";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await api(`/api/auth/${mode}`, { method: "POST", body: { ...fd, isPro: fd.isPro === "on" } });
      router.push("/");
      router.refresh();
    } catch (e) { setErr((e as Error).message); }
  }
  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm space-y-3 rounded-xl bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">{mode === "login" ? "Connexion" : "Créer un compte"}</h1>
      {mode === "register" && <input name="name" placeholder="Nom ou pseudo" required className={input} />}
      <input name="email" type="email" placeholder="Email" required className={input} />
      <input name="password" type="password" placeholder="Mot de passe" required className={input} />
      {mode === "register" && (
        <>
          <input name="phone" placeholder="Téléphone (facultatif)" className={input} />
          <label className="flex gap-2 text-sm"><input type="checkbox" name="isPro" /> Je suis un professionnel</label>
        </>
      )}
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button className="w-full rounded-lg bg-sky-700 py-2 font-semibold text-white">{mode === "login" ? "Se connecter" : "Créer mon compte"}</button>
      <p className="text-center text-sm">
        {mode === "login" ? <a href="/inscription" className="text-sky-700">Pas de compte ? S&apos;inscrire</a> : <a href="/connexion" className="text-sky-700">Déjà inscrit ? Se connecter</a>}
      </p>
    </form>
  );
}
