import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { euro } from "@/lib/format";
import ChatBox from "@/components/ChatBox";

async function Conv({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getUserId();
  if (!userId) redirect("/connexion");
  const c = await prisma.conversation.findUnique({
    where: { id },
    include: { listing: { select: { id: true, title: true, price: true, sellerId: true, seller: { select: { name: true } } } }, buyer: { select: { name: true } } },
  });
  if (!c || (c.buyerId !== userId && c.listing.sellerId !== userId)) notFound();
  await prisma.message.updateMany({ where: { conversationId: id, senderId: { not: userId }, readAt: null }, data: { readAt: new Date() } });
  const messages = await prisma.message.findMany({ where: { conversationId: id }, orderBy: { createdAt: "asc" } });
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <p className="font-semibold">{c.buyerId === userId ? c.listing.seller.name : c.buyer.name}</p>
        <Link href={`/annonces/${c.listing.id}`} className="text-sm text-sky-700">{c.listing.title} · {euro(c.listing.price)}</Link>
      </div>
      <ChatBox convId={id} me={userId} initial={messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))} />
    </div>
  );
}

export default function Page({ params }: PageProps<"/messages/[id]">) {
  return <Suspense><Conv params={params} /></Suspense>;
}
