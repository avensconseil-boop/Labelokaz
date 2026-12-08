import { z } from "zod";
import { isValidSiret } from "./plans";
import { FUELS, GEARBOXES, VEHICLE_TYPES, CRITAIR } from "./constants";

const vals = <T extends readonly { value: string }[]>(l: T) => l.map((x) => x.value) as [string, ...string[]];
const year = new Date().getFullYear();

export const listingSchema = z.object({
  title: z.string().trim().min(5).max(100),
  description: z.string().trim().min(20).max(5000),
  price: z.coerce.number().int().min(1).max(5_000_000),
  brand: z.string().min(1),
  model: z.string().min(1),
  year: z.coerce.number().int().min(1900).max(year + 1),
  mileage: z.coerce.number().int().min(0).max(2_000_000),
  fuel: z.enum(vals(FUELS)),
  gearbox: z.enum(vals(GEARBOXES)),
  vehicleType: z.enum(vals(VEHICLE_TYPES)),
  color: z.string().max(30).optional().nullable(),
  doors: z.coerce.number().int().min(1).max(7).optional().nullable(),
  seats: z.coerce.number().int().min(1).max(9).optional().nullable(),
  powerDin: z.coerce.number().int().min(1).max(2000).optional().nullable(),
  fiscalPower: z.coerce.number().int().min(1).max(200).optional().nullable(),
  critair: z.enum(CRITAIR).optional().nullable(),
  firstRegistration: z.coerce.date().optional().nullable(),
  city: z.string().trim().min(1),
  zipcode: z.string().regex(/^\d{5}$/, "Code postal invalide"),
  images: z.array(z.string()).max(10).default([]),
});

export const companySchema = z.object({
  name: z.string().trim().min(2, "Raison sociale requise"),
  siret: z.string().transform((v) => v.replace(/\s/g, "")).refine(isValidSiret, "SIRET invalide"),
  address: z.string().trim().min(3),
  zipcode: z.string().regex(/^\d{5}$/, "Code postal invalide"),
  city: z.string().trim().min(1),
  phone: z.string().trim().min(10, "Téléphone requis"),
  website: z.string().trim().url().optional().or(z.literal("").transform(() => undefined)),
});

const base = { email: z.string().email(), password: z.string().min(8, "8 caractères minimum"), name: z.string().trim().min(2), phone: z.string().optional() };
export const registerSchema = z.discriminatedUnion("accountType", [
  z.object({ ...base, accountType: z.literal("particulier") }),
  z.object({ ...base, accountType: z.literal("pro"), company: companySchema }),
]);

export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });

export const departmentOf = (zip: string) =>
  zip.startsWith("97") ? zip.slice(0, 3) : zip.startsWith("20") ? (Number(zip) < 20200 ? "2A" : "2B") : zip.slice(0, 2);
