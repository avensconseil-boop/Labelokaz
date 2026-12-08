import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { euro, km, ago } from "@/lib/format";
import { FUELS, GEARBOXES, VEHICLE_TYPES, labelOf } from "@/lib/constants";
import { CarImage } from "@/components/ListingCard";
import FavoriteButton from "@/components/FavoriteButton";
import ContactSeller from "@/components/ContactSeller";
import { proIsActive } from "@/lib/plans";

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getUserId();
  const l = await prisma.listing.findUnique({
    where: { id },
    include: {
      seller: {
        select: {
          id: true, name: true, isPro: true, createdAt: true, subscriptionStatus: true, currentPeriodEnd: true,
          company: { select: { name: true, city: true, phone: true, website: true } }, _count: { select: { listings: true } },
        },
      },
    },
  });
  // Annonce d'un pro sans abonnement actif : invisible (sauf pour le vendeur)
  if (!l || (l.sellerId !== userId && l.seller.isPro && !proIsActive(l.seller))) notFound();
  if (l.sellerId !== userId) await prisma.listing.update({ where: { id }, data: { views: { increment: 1 } } });
  const isFav = userId ? !!(await prisma.favorite.findUnique({ where: { userId_listingId: { userId, listingId: id } } })) : false;
  const similar = await prisma.listing.findMany({
    where: { brand: l.brand, model: l.model, status: "active", id: { not: l.id } },
    take: 4, orderBy: { createdAt: "desc" }, select: { id: true, title: true, price: true, year: true, mileage: true },
  });

  const specs: [string, string | number | null | undefined][] = [
    ["Marque", l.brand], ["Modèle", l.model], ["Année modèle", l.year],
    ["1re mise en circulation", l.firstRegistration?.toLocaleDateString("fr-FR", { month: "2-digit", year: "numeric" })],
    ["Kilométrage", km(l.mileage)], ["Carburant", labelOf(FUELS, l.fuel)], ["Boîte de vitesse", labelOf(GEARBOXES, l.gearbox)],
    ["Type de véhicule", labelOf(VEHICLE_TYPES, l.vehicleType)], ["Couleur", l.color], ["Portes", l.doors], ["Places", l.seats],
    ["Puissance DIN", l.powerDin && `${l.powerDin} ch`], ["Puissance fiscale", l.fiscalPower && `${l.fiscalPower} CV`],
    ["Crit'Air", l.critair],
  ];

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <article className="space-y-4">
        <div className="grid grid-cols-4 gap-2">
          <CarImage src={l.images[0]} alt={l.title} className="col-span-4 h-96 w-full rounded-xl" />
          {l.images.slice(1, 5).map((src) => <CarImage key={src} src={src} alt="" className="h-24 w-full rounded-lg" />)}
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          {l.status !== "active" && <p className="mb-2 inline-block rounded bg-amber-100 px-2 py-1 text-sm">{l.status === "sold" ? "Vendue" : "Archivée"}</p>}
          <h1 className="text-2xl font-bold">{l.title}</h1>
          <p className="text-2xl font-bold text-sky-700">{euro(l.price)}</p>
          <p className="text-sm text-slate-500">{l.city} {l.zipcode} · publiée {ago(l.createdAt)} · {l.views} vues</p>
          <div className="mt-3"><FavoriteButton listingId={l.id} initial={isFav} /></div>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-lg font-semibold">Caractéristiques</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            {specs.filter(([, v]) => v != null && v !== "").map(([k, v]) => (
              <div key={k}><dt className="text-slate-500">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-lg font-semibold">Description</h2>
          <p className="whitespace-pre-line text-sm">{l.description}</p>
        </div>
        {similar.length > 0 && (
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold">Annonces similaires</h2>
            <ul className="space-y-1 text-sm">
              {similar.map((s) => <li key={s.id}><Link href={`/annonces/${s.id}`} className="text-sky-700">{s.title}</Link> · {euro(s.price)} · {km(s.mileage)}</li>)}
            </ul>
          </div>
        )}
      </article>
      <aside className="space-y-4">
        <div className="sticky top-20 space-y-3 rounded-xl bg-white p-5 shadow-sm">
          <p className="font-semibold">{l.seller.company?.name ?? l.seller.name} {l.seller.isPro && <span className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 text-xs text-white">Pro</span>}</p>
          {l.seller.company && (
            <p className="text-sm text-slate-600">
              {l.seller.company.city} · {l.seller.company.phone}
              {l.seller.company.website && <> · <a href={l.seller.company.website} className="text-sky-700" target="_blank" rel="noopener noreferrer">Site web</a></>}
            </p>
          )}
          <p className="text-xs text-slate-500">{l.seller._count.listings} annonce(s) · membre depuis {l.seller.createdAt.getFullYear()}</p>
          {userId === l.sellerId
            ? <Link href={`/annonces/${l.id}/modifier`} className="block rounded-lg border py-2 text-center">Modifier mon annonce</Link>
            : <ContactSeller listingId={l.id} loggedIn={!!userId} />}
        </div>
      </aside>
    </div>
  );
}

export default function Page({ params }: PageProps<"/annonces/[id]">) {
  return <Suspense fallback={<p>Chargement…</p>}><Detail params={params} /></Suspense>;
}
