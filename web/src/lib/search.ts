import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { visibleSellerWhere } from "./plans";

const int = z.coerce.number().int().nonnegative().optional();
const list = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((v) => (v == null ? undefined : (Array.isArray(v) ? v : v.split(",")).filter(Boolean)));

export const filtersSchema = z.object({
  q: z.string().trim().optional(),
  brand: z.string().optional(),
  model: z.string().optional(),
  priceMin: int,
  priceMax: int,
  yearMin: int,
  yearMax: int,
  kmMin: int,
  kmMax: int,
  fuel: list,
  gearbox: list,
  vehicleType: list,
  critair: list,
  department: z.string().optional(),
  sellerType: z.enum(["pro", "particulier"]).optional(),
  sort: z.enum(["recent", "price_asc", "price_desc", "km_asc", "year_desc"]).default("recent"),
  page: z.coerce.number().int().min(1).default(1),
});
export type Filters = z.infer<typeof filtersSchema>;

/** Accepte URLSearchParams ou l'objet searchParams de Next. */
export function parseFilters(input: URLSearchParams | Record<string, string | string[] | undefined>) {
  const obj: Record<string, unknown> = {};
  if (input instanceof URLSearchParams) {
    for (const k of new Set(input.keys())) {
      const all = input.getAll(k);
      obj[k] = all.length > 1 ? all : all[0];
    }
  } else Object.assign(obj, input);
  for (const k of Object.keys(obj)) if (obj[k] === "") delete obj[k];
  return filtersSchema.parse(obj);
}

export function buildWhere(f: Filters, since?: Date): Prisma.ListingWhereInput {
  const range = (min?: number, max?: number) =>
    min != null || max != null ? { ...(min != null && { gte: min }), ...(max != null && { lte: max }) } : undefined;
  return {
    status: "active",
    ...(since && { createdAt: { gt: since } }),
    ...(f.q && {
      OR: [
        { title: { contains: f.q, mode: "insensitive" } },
        { description: { contains: f.q, mode: "insensitive" } },
      ],
    }),
    ...(f.brand && { brand: f.brand }),
    ...(f.model && { model: f.model }),
    ...(range(f.priceMin, f.priceMax) && { price: range(f.priceMin, f.priceMax) }),
    ...(range(f.yearMin, f.yearMax) && { year: range(f.yearMin, f.yearMax) }),
    ...(range(f.kmMin, f.kmMax) && { mileage: range(f.kmMin, f.kmMax) }),
    ...(f.fuel?.length && { fuel: { in: f.fuel } }),
    ...(f.gearbox?.length && { gearbox: { in: f.gearbox } }),
    ...(f.vehicleType?.length && { vehicleType: { in: f.vehicleType } }),
    ...(f.critair?.length && { critair: { in: f.critair } }),
    ...(f.department && { department: f.department }),
    // Annonces des pros sans abonnement actif masquées
    seller: f.sellerType === "particulier" ? { isPro: false }
      : f.sellerType === "pro" ? visibleSellerWhere.OR[1]
      : visibleSellerWhere,
  };
}

const ORDER: Record<Filters["sort"], Prisma.ListingOrderByWithRelationInput> = {
  recent: { createdAt: "desc" },
  price_asc: { price: "asc" },
  price_desc: { price: "desc" },
  km_asc: { mileage: "asc" },
  year_desc: { year: "desc" },
};

export const PAGE_SIZE = 20;

export const listingCardSelect = {
  id: true, title: true, price: true, brand: true, model: true, year: true, mileage: true,
  fuel: true, gearbox: true, city: true, zipcode: true, images: true, createdAt: true,
  seller: { select: { isPro: true } },
} satisfies Prisma.ListingSelect;

export async function searchListings(f: Filters) {
  const where = buildWhere(f);
  const [total, items] = await Promise.all([
    prisma.listing.count({ where }),
    prisma.listing.findMany({
      where,
      orderBy: [ORDER[f.sort], { id: "asc" }],
      skip: (f.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: listingCardSelect,
    }),
  ]);
  return { total, page: f.page, pageSize: PAGE_SIZE, pages: Math.ceil(total / PAGE_SIZE), items };
}

/** Convertit des filtres en query string (pour liens, alertes). */
export function filtersToQuery(f: Partial<Filters>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) {
    if (v == null || v === "" || k === "page") continue;
    if (Array.isArray(v)) { if (v.length) p.set(k, v.join(",")); }
    else p.set(k, String(v));
  }
  return p.toString();
}
