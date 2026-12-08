import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import ListingForm from "@/components/ListingForm";

async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getUserId();
  if (!userId) redirect("/connexion");
  const l = await prisma.listing.findUnique({ where: { id } });
  if (!l || l.sellerId !== userId) notFound();
  return <ListingForm initial={{ ...l, firstRegistration: l.firstRegistration?.toISOString() ?? null, createdAt: null, updatedAt: null }} />;
}

export default function Page({ params }: PageProps<"/annonces/[id]/modifier">) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">Modifier l&apos;annonce</h1>
      <Suspense><Edit params={params} /></Suspense>
    </div>
  );
}
