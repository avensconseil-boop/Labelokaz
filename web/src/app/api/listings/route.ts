import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { parseFilters, searchListings } from "@/lib/search";
import { listingSchema, departmentOf } from "@/lib/validation";
import { handle, json, unauthorized } from "@/lib/http";

// GET /api/listings?brand=Renault&priceMax=15000&fuel=diesel,essence&sort=price_asc&page=2
export const GET = (req: Request) =>
  handle(async () => json(await searchListings(parseFilters(new URL(req.url).searchParams))));

export const POST = (req: Request) =>
  handle(async () => {
    const userId = await getUserId(req);
    if (!userId) return unauthorized();
    const data = listingSchema.parse(await req.json());
    const listing = await prisma.listing.create({
      data: { ...data, department: departmentOf(data.zipcode), sellerId: userId },
    });
    return json(listing, 201);
  });
