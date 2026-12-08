import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { ago } from "@/lib/format";

async function List() {
  const userId = await getUserId();
  if (!userId) redirect("/connexion");
  const convs = await prisma.conversation.findMany({
    where: { OR: [{ buyerId: userId }, { listing: { sellerId: userId } }] },
    orderBy: { updatedAt: "desc" },
    include: {
      listing: { select: { title: true, seller: { select: { id: true, name: true } } } },
      buyer: { select: { name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
      _count: { select: { messages: { where: { readAt: null, senderId: { not: userId } } } } },
    },
  });
  if (!convs.length) return <p className="text-slate-500">Aucun message.</p>;
  return (
    <ul className="divide-y rounded-xl bg-white shadow-sm">
      {convs.map((c) => (
        <li key={c.id}>
          <Link href={`/messages/${c.id}`} className="flex items-center gap-3 p-4 hover:bg-slate-50">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{c.buyerId === userId ? c.listing.seller.name : c.buyer.name} · <span className="font-normal text-slate-600">{c.listing.title}</span></p>
              <p className="truncate text-sm text-slate-500">{c.messages[0]?.body}</p>
            </div>
            <span className="text-xs text-slate-400">{ago(c.updatedAt)}</span>
            {c._count.messages > 0 && <span className="rounded-full bg-sky-700 px-2 text-xs text-white">{c._count.messages}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  return <><h1 className="mb-4 text-2xl font-bold">Messages</h1><Suspense><List /></Suspense></>;
}
