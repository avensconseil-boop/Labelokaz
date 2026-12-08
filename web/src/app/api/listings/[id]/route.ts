import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { listingSchema, departmentOf } from "@/lib/validation";
import { error, handle, json, unauthorized } from "@/lib/http";
import { z } from "zod";
import { canPublish } from "@/lib/publishing";
import { proIsActive } from "@/lib/plans";

type Ctx = { params: Promise<{ id: string }> };

export const GET = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    const userId = await getUserId(req);
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        seller: {
          select: { id: true, name: true, isPro: true, createdAt: true, subscriptionStatus: true, currentPeriodEnd: true, company: { select: { name: true, city: true, phone: true, website: true } } },
        },
      },
    });
    if (!listing || (listing.sellerId !== userId && listing.seller.isPro && !proIsActive(listing.seller))) return error("Annonce introuvable", 404);
    if (listing.sellerId !== userId) await prisma.listing.update({ where: { id }, data: { views: { increment: 1 } } });
    const { id: sid, name, isPro, createdAt, company } = listing.seller;
    return json({ ...listing, seller: { id: sid, name, isPro, createdAt, company } });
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
    if (data.status === "active") {
      const current = await prisma.listing.findUnique({ where: { id }, select: { status: true } });
      if (current?.status !== "active") {
        const denied = await canPublish((await getUserId(req))!, id);
        if (denied) return error(denied.message, denied.status);
      }
    }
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
