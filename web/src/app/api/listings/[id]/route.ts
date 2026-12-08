import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { listingSchema, departmentOf } from "@/lib/validation";
import { error, handle, json, unauthorized } from "@/lib/http";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

export const GET = (_req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    const listing = await prisma.listing.update({
      where: { id },
      data: { views: { increment: 1 } },
      include: { seller: { select: { id: true, name: true, isPro: true, createdAt: true } } },
    }).catch(() => null);
    return listing ? json(listing) : error("Annonce introuvable", 404);
  });

async function owned(req: Request, id: string) {
  const userId = await getUserId(req);
  if (!userId) return { res: unauthorized() };
  const l = await prisma.listing.findUnique({ where: { id }, select: { sellerId: true } });
  if (!l) return { res: error("Annonce introuvable", 404) };
  if (l.sellerId !== userId) return { res: error("Interdit", 403) };
  return {};
}

const patchSchema = listingSchema.partial().extend({ status: z.enum(["active", "sold", "archived"]).optional() });

export const PATCH = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    const { res } = await owned(req, id);
    if (res) return res;
    const data = patchSchema.parse(await req.json());
    const listing = await prisma.listing.update({
      where: { id },
      data: { ...data, ...(data.zipcode && { department: departmentOf(data.zipcode) }) },
    });
    return json(listing);
  });

export const DELETE = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    const { res } = await owned(req, id);
    if (res) return res;
    await prisma.listing.delete({ where: { id } });
    return json({ ok: true });
  });
