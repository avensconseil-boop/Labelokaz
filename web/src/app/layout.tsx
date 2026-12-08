import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import "./globals.css";
import { APP_NAME } from "@/lib/constants";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export const metadata: Metadata = { title: `${APP_NAME} – Voitures d'occasion`, description: "Achetez et vendez des voitures d'occasion" };

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user)
    return (
      <div className="flex items-center gap-4 text-sm">
        <Link href="/tarifs">Professionnels</Link>
        <Link href="/connexion" className="font-medium">Se connecter</Link>
      </div>
    );
  return (
    <div className="flex items-center gap-4 text-sm">
      {user.isPro && <Link href="/pro" className="font-semibold text-sky-700">Espace Pro</Link>}
      <Link href="/favoris">♡ Favoris</Link>
      <Link href="/alertes">🔔 Alertes</Link>
      <Link href="/messages">✉ Messages</Link>
      <Link href="/mes-annonces">Mes annonces</Link>
      <LogoutButton />
    </div>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-10 border-b bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
            <Link href="/" className="text-xl font-extrabold text-sky-700">{APP_NAME}</Link>
            <Link href="/deposer" className="rounded-lg bg-sky-700 px-3 py-1.5 text-sm font-semibold text-white">+ Déposer une annonce</Link>
            <div className="ml-auto"><Suspense fallback={null}><UserMenu /></Suspense></div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
