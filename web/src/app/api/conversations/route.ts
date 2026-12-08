import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { error, handle, json, unauthorized } from "@/lib/http";
import { z } from "zod";

// Liste des conversations (acheteur ou vendeur)
export async function GET(req: Request) {
  const userId = await getUserId(req);
  if (!userId) return unauthorized();
  const convs = await prisma.conversation.findMany({
    where: { OR: [{ buyerId: userId }, { listing: { sellerId: userId } }] },
    orderBy: { updatedAt: "desc" },
    include: {
      listing: { select: { id: true, title: true, price: true, images: true, seller: { select: { id: true, name: true } } } },
      buyer: { select: { id: true, name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
      _count: { select: { messages: { where: { readAt: null, senderId: { not: userId } } } } },
    },
  });
  return json({
    items: convs.map((c) => ({
      id: c.id,
      listing: { id: c.listing.id, title: c.listing.title, price: c.listing.price, image: c.listing.images[0] ?? null },
      other: c.buyerId === userId ? c.listing.seller : c.buyer,
      lastMessage: c.messages[0] ?? null,
      unread: c._count.messages,
      updatedAt: c.updatedAt,
    })),
  });
}

// Contacter le vendeur : crée (ou réutilise) la conversation et envoie le 1er message
export const POST = (req: Request) =>
  handle(async () => {
    const userId = await getUserId(req);
    if (!userId) return unauthorized();
    const { listingId, body } = z.object({ listingId: z.string(), body: z.string().trim().min(1).max(2000) }).parse(await req.json());
    const listing = await prisma.listing.findUnique({ where: { id: listingId }, select: { sellerId: true } });
    if (!listing) return error("Annonce introuvable", 404);
    if (listing.sellerId === userId) return error("Vous êtes le vendeur de cette annonce", 400);
    const conv = await prisma.conversation.upsert({
      where: { listingId_buyerId: { listingId, buyerId: userId } },
      create: { listingId, buyerId: userId },
      update: { updatedAt: new Date() },
    });
    await prisma.message.create({ data: { conversationId: conv.id, senderId: userId, body } });
    return json({ id: conv.id }, 201);
  });
