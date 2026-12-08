import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { euro } from "@/lib/format";
import MyListingActions from "@/components/MyListingActions";

async function List() {
  const userId = await getUserId();
  if (!userId) redirect("/connexion");
  const items = await prisma.listing.findMany({
    where: { sellerId: userId }, orderBy: { createdAt: "desc" },
    select: { id: true, title: true, price: true, status: true, views: true, _count: { select: { favorites: true, conversations: true } } },
  });
  if (!items.length) return <p className="text-slate-500">Vous n&apos;avez pas encore d&apos;annonce. <Link href="/deposer" className="text-sky-700">Déposer une annonce</Link></p>;
  return (
    <ul className="space-y-3">
      {items.map((l) => (
        <li key={l.id} className="flex flex-wrap items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
          <div className="flex-1">
            <Link href={`/annonces/${l.id}`} className="font-semibold text-sky-700">{l.title}</Link>
            <p className="text-sm text-slate-500">{euro(l.price)} · {l.status === "active" ? "En ligne" : l.status === "sold" ? "Vendue" : "Archivée"} · {l.views} vues · {l._count.favorites} favoris · {l._count.conversations} contacts</p>
          </div>
          <MyListingActions id={l.id} status={l.status} />
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  return <><h1 className="mb-4 text-2xl font-bold">Mes annonces</h1><Suspense><List /></Suspense></>;
}
