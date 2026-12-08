import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { appUrl, stripe } from "@/lib/stripe";
import { error, handle, json, unauthorized } from "@/lib/http";

// Portail Stripe : changer de carte, voir les factures, résilier.
export const POST = (req: Request) =>
  handle(async () => {
    if (!process.env.STRIPE_SECRET_KEY) return error("Paiement non configuré (STRIPE_SECRET_KEY manquant)", 503);
    const userId = await getUserId(req);
    if (!userId) return unauthorized();
    const u = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!u.stripeCustomerId) return error("Aucun abonnement", 404);
    const s = await stripe().billingPortal.sessions.create({ customer: u.stripeCustomerId, return_url: `${appUrl()}/pro`, locale: "fr" });
    return json({ url: s.url });
  });
