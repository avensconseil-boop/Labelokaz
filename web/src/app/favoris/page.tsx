import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { listingCardSelect } from "@/lib/search";
import ListingCard from "@/components/ListingCard";

async function List() {
  const userId = await getUserId();
  if (!userId) redirect("/connexion");
  const favs = await prisma.favorite.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, select: { listing: { select: listingCardSelect } } });
  if (!favs.length) return <p className="text-slate-500">Aucune annonce sauvegardée.</p>;
  return <div className="space-y-3">{favs.map((f) => <ListingCard key={f.listing.id} l={f.listing} />)}</div>;
}

export default function Page() {
  return <><h1 className="mb-4 text-2xl font-bold">Mes favoris</h1><Suspense><List /></Suspense></>;
}
