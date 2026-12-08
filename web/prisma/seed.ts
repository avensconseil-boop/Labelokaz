import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { BRANDS } from "../src/lib/constants";

const prisma = new PrismaClient();
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const CITIES = [
  ["Paris", "75011"], ["Lyon", "69003"], ["Marseille", "13008"], ["Toulouse", "31000"], ["Nantes", "44000"],
  ["Bordeaux", "33000"], ["Lille", "59000"], ["Rennes", "35000"], ["Strasbourg", "67000"], ["Nice", "06000"],
  ["Montpellier", "34000"], ["Grenoble", "38000"], ["Dijon", "21000"], ["Tours", "37000"], ["Rouen", "76000"],
];
const TYPES = ["citadine", "berline", "break", "suv", "coupe", "monospace"];

async function main() {
  await prisma.user.deleteMany();
  const passwordHash = await bcrypt.hash("password123", 10);
  const users = await Promise.all([
    prisma.user.create({ data: { email: "demo@example.com", name: "Demo", passwordHash } }),
    prisma.user.create({
      data: {
        email: "garage@example.com", name: "Marc", isPro: true, passwordHash,
        subscriptionStatus: "trialing", currentPeriodEnd: new Date(Date.now() + 45 * 86400000),
        company: { create: { name: "Garage du Centre", siret: "73282932000074", address: "12 rue de la Gare", zipcode: "69003", city: "Lyon", phone: "04 72 00 00 00" } },
      },
    }),
    prisma.user.create({ data: { email: "julie@example.com", name: "Julie", passwordHash } }),
  ]);
  const brands = Object.keys(BRANDS);
  for (let i = 0; i < 120; i++) {
    const brand = pick(brands);
    const model = pick(BRANDS[brand]);
    const year = 2008 + Math.floor(Math.random() * 18);
    const age = 2026 - year;
    const mileage = Math.max(500, Math.round((age * 13000 + (Math.random() - 0.5) * 30000) / 100) * 100);
    const fuel = brand === "Tesla" ? "electrique" : pick(["essence", "essence", "diesel", "diesel", "hybride", "electrique", "gpl"]);
    const gearbox = fuel === "electrique" ? "automatique" : pick(["manuelle", "manuelle", "automatique"]);
    const price = Math.max(1500, Math.round((35000 * Math.pow(0.86, age) * (0.7 + Math.random() * 0.6)) / 100) * 100);
    const [city, zipcode] = pick(CITIES);
    await prisma.listing.create({
      data: {
        sellerId: pick(users).id,
        title: `${brand} ${model} ${fuel === "electrique" ? "électrique" : ""} ${year}`.replace(/\s+/g, " "),
        description: `${brand} ${model} de ${year}, ${mileage.toLocaleString("fr-FR")} km. Entretien à jour, carnet disponible. Contrôle technique OK. Visible sur ${city}.`,
        price, brand, model, year, mileage, fuel, gearbox,
        vehicleType: pick(TYPES),
        color: pick(["Blanc", "Noir", "Gris", "Bleu", "Rouge"]),
        doors: pick([3, 5, 5]), seats: 5,
        powerDin: 70 + Math.floor(Math.random() * 180),
        fiscalPower: 4 + Math.floor(Math.random() * 8),
        critair: fuel === "electrique" ? "0" : year >= 2011 ? "1" : "2",
        firstRegistration: new Date(year, Math.floor(Math.random() * 12), 1),
        city, zipcode, department: zipcode.slice(0, 2),
        images: [],
        createdAt: new Date(Date.now() - Math.random() * 30 * 86400000),
      },
    });
  }
  console.log("Seed OK : 3 utilisateurs (mot de passe password123), 120 annonces");
}
main().finally(() => prisma.$disconnect());
