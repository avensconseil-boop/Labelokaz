import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { json, unauthorized } from "@/lib/http";

export async function DELETE(req: Request, { params }: { params: Promise<{ listingId: string }> }) {
  const userId = await getUserId(req);
  if (!userId) return unauthorized();
  const { listingId } = await params;
  await prisma.favorite.deleteMany({ where: { userId, listingId } });
  return json({ ok: true });
}
