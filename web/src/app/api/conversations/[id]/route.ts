import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { error, handle, json, unauthorized } from "@/lib/http";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

async function load(userId: string, id: string) {
  const conv = await prisma.conversation.findUnique({
    where: { id },
    include: {
      listing: { select: { id: true, title: true, price: true, images: true, sellerId: true, seller: { select: { id: true, name: true } } } },
      buyer: { select: { id: true, name: true } },
    },
  });
  if (!conv || (conv.buyerId !== userId && conv.listing.sellerId !== userId)) return null;
  return conv;
}

export async function GET(req: Request, { params }: Ctx) {
  const userId = await getUserId(req);
  if (!userId) return unauthorized();
  const { id } = await params;
  const conv = await load(userId, id);
  if (!conv) return error("Conversation introuvable", 404);
  await prisma.message.updateMany({ where: { conversationId: id, senderId: { not: userId }, readAt: null }, data: { readAt: new Date() } });
  const messages = await prisma.message.findMany({ where: { conversationId: id }, orderBy: { createdAt: "asc" } });
  return json({ ...conv, other: conv.buyerId === userId ? conv.listing.seller : conv.buyer, messages });
}

// Répondre dans une conversation
export const POST = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const userId = await getUserId(req);
    if (!userId) return unauthorized();
    const { id } = await params;
    if (!(await load(userId, id))) return error("Conversation introuvable", 404);
    const { body } = z.object({ body: z.string().trim().min(1).max(2000) }).parse(await req.json());
    const msg = await prisma.message.create({ data: { conversationId: id, senderId: userId, body } });
    await prisma.conversation.update({ where: { id }, data: { updatedAt: new Date() } });
    return json(msg, 201);
  });
