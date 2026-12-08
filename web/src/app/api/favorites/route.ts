import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { listingCardSelect } from "@/lib/search";
import { handle, json, unauthorized } from "@/lib/http";
import { z } from "zod";

export async function GET(req: Request) {
  const userId = await getUserId(req);
  if (!userId) return unauthorized();
  const favs = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { listing: { select: { ...listingCardSelect, status: true } } },
  });
  return json({ items: favs.map((f) => f.listing) });
}

export const POST = (req: Request) =>
  handle(async () => {
    const userId = await getUserId(req);
    if (!userId) return unauthorized();
    const { listingId } = z.object({ listingId: z.string() }).parse(await req.json());
    await prisma.favorite.upsert({
      where: { userId_listingId: { userId, listingId } },
      create: { userId, listingId },
      update: {},
    });
    return json({ ok: true }, 201);
  });
