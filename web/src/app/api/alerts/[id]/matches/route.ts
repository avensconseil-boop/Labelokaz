import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { buildWhere, filtersSchema, listingCardSelect } from "@/lib/search";
import { error, json, unauthorized } from "@/lib/http";

// Nouvelles annonces correspondant à l'alerte ; marque l'alerte comme consultée.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId(req);
  if (!userId) return unauthorized();
  const { id } = await params;
  const alert = await prisma.alert.findFirst({ where: { id, userId } });
  if (!alert) return error("Alerte introuvable", 404);
  const items = await prisma.listing.findMany({
    where: buildWhere(filtersSchema.parse(alert.filters), alert.lastCheckedAt),
    orderBy: { createdAt: "desc" },
    take: 50,
    select: listingCardSelect,
  });
  await prisma.alert.update({ where: { id }, data: { lastCheckedAt: new Date() } });
  return json({ items });
}
