import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { listingCardSelect } from "@/lib/search";
import { json, unauthorized } from "@/lib/http";

export async function GET(req: Request) {
  const userId = await getUserId(req);
  if (!userId) return unauthorized();
  const items = await prisma.listing.findMany({
    where: { sellerId: userId },
    orderBy: { createdAt: "desc" },
    select: { ...listingCardSelect, status: true, views: true, _count: { select: { favorites: true } } },
  });
  return json({ items });
}
