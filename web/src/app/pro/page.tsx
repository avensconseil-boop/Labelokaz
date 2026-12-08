import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { PRO_PRICE_EUR, PRO_TRIAL_DAYS, STATUS_LABEL, proIsActive } from "@/lib/plans";
import BillingButton from "@/components/BillingButtons";

const date = (d: Date | null) => d?.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const userId = await getUserId();
  if (!userId) redirect("/connexion");
  const u = await prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { company: true } });
  if (!u.isPro) redirect("/tarifs");
  const sp = await searchParams;
  const active = proIsActive(u);
  const [online, views, contacts] = await Promise.all([
    prisma.listing.count({ where: { sellerId: userId, status: "active" } }),
    prisma.listing.aggregate({ where: { sellerId: userId }, _sum: { views: true } }),
    prisma.conversation.count({ where: { listing: { sellerId: userId } } }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Espace Pro · {u.company?.name}</h1>
      {sp.paiement === "ok" && <p className="rounded-lg bg-emerald-50 p-3 text-emerald-800">Merci ! Votre abonnement est en cours d&apos;activation (quelques secondes).</p>}
      {sp.paiement === "annule" && <p className="rounded-lg bg-amber-50 p-3 text-amber-800">Paiement annulé. Vous pouvez reprendre quand vous voulez.</p>}

      <section className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="mb-2 text-lg font-semibold">Abonnement</h2>
        <p>
          Statut : <b className={active ? "text-emerald-700" : "text-amber-700"}>{STATUS_LABEL[u.subscriptionStatus] ?? u.subscriptionStatus}</b>
          {u.currentPeriodEnd && active && (
            <span className="text-slate-600"> · {u.subscriptionStatus === "trialing" ? "fin de l'essai" : u.cancelAtPeriodEnd ? "se termine" : "prochain prélèvement"} le {date(u.currentPeriodEnd)}</span>
          )}
        </p>
        {!active && (
          <div className="mt-3 space-y-3">
            <p className="text-slate-700">
              Annonces illimitées pour <b>{PRO_PRICE_EUR} € HT/mois</b>, sans engagement.
              {!u.stripeSubscriptionId && <> Les <b>{PRO_TRIAL_DAYS} premiers jours sont offerts</b>.</>}
              {online > 0 && <> Vos {online} annonce(s) sont masquées tant que l&apos;abonnement n&apos;est pas actif.</>}
            </p>
            <BillingButton kind="checkout" label={u.stripeSubscriptionId ? "Réactiver mon abonnement" : `Démarrer l'essai gratuit de ${PRO_TRIAL_DAYS} jours`} />
          </div>
        )}
        {u.stripeCustomerId && <div className="mt-3"><BillingButton kind="portal" label="Gérer mon abonnement et mes factures" /></div>}
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[["Annonces en ligne", online], ["Vues totales", views._sum.views ?? 0], ["Contacts reçus", contacts]].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">{k}</p><p className="text-2xl font-bold">{v}</p></div>
        ))}
      </section>

      <section className="flex flex-wrap gap-2">
        {active && <Link href="/deposer" className="rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white">+ Déposer une annonce</Link>}
        <Link href="/mes-annonces" className="rounded-lg border bg-white px-4 py-2">Gérer mes annonces</Link>
        <Link href="/messages" className="rounded-lg border bg-white px-4 py-2">Messages</Link>
      </section>

      {u.company && (
        <section className="rounded-xl bg-white p-5 text-sm shadow-sm">
          <h2 className="mb-2 text-lg font-semibold">Entreprise</h2>
          <p>{u.company.name} · SIRET {u.company.siret}</p>
          <p>{u.company.address}, {u.company.zipcode} {u.company.city} · {u.company.phone}</p>
          {u.company.website && <p>{u.company.website}</p>}
        </section>
      )}
    </div>
  );
}

export default function Page({ searchParams }: PageProps<"/pro">) {
  return <Suspense fallback={<p>Chargement…</p>}><Dashboard searchParams={searchParams} /></Suspense>;
}
