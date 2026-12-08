import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { json, unauthorized } from "@/lib/http";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId(req);
  if (!userId) return unauthorized();
  const { id } = await params;
  await prisma.alert.deleteMany({ where: { id, userId } });
  return json({ ok: true });
}
