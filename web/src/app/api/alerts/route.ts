import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { buildWhere, filtersSchema } from "@/lib/search";
import { handle, json, unauthorized } from "@/lib/http";
import { z } from "zod";

export async function GET(req: Request) {
  const userId = await getUserId(req);
  if (!userId) return unauthorized();
  const alerts = await prisma.alert.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  // nombre de nouvelles annonces depuis la dernière consultation
  const items = await Promise.all(
    alerts.map(async (a) => ({
      ...a,
      newCount: await prisma.listing.count({ where: buildWhere(filtersSchema.parse(a.filters), a.lastCheckedAt) }),
    })),
  );
  return json({ items });
}

export const POST = (req: Request) =>
  handle(async () => {
    const userId = await getUserId(req);
    if (!userId) return unauthorized();
    const body = z
      .object({ name: z.string().trim().min(1).max(80), filters: z.record(z.string(), z.unknown()), emailEnabled: z.boolean().optional() })
      .parse(await req.json());
    const filters = filtersSchema.parse(body.filters);
    const stored: Record<string, unknown> = { ...filters };
    delete stored.page;
    const alert = await prisma.alert.create({
      data: { userId, name: body.name, filters: stored as object, emailEnabled: body.emailEnabled ?? true },
    });
    return json(alert, 201);
  });
