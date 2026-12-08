import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { appUrl, ensureCustomer, priceLineItem, stripe } from "@/lib/stripe";
import { PRO_TRIAL_DAYS, proIsActive } from "@/lib/plans";
import { error, handle, json, unauthorized } from "@/lib/http";

// Démarre l'abonnement Pro : renvoie l'URL de paiement Stripe Checkout.
// Moyens de paiement (carte, SEPA…) : à activer dans le tableau de bord Stripe.
export const POST = (req: Request) =>
  handle(async () => {
    if (!process.env.STRIPE_SECRET_KEY) return error("Paiement non configuré (STRIPE_SECRET_KEY manquant)", 503);
    const userId = await getUserId(req);
    if (!userId) return unauthorized();
    const u = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!u.isPro) return error("Réservé aux comptes professionnels", 403);
    if (proIsActive(u)) return error("Abonnement déjà actif", 409);
    const customer = await ensureCustomer(userId);
    // Essai offert une seule fois : pas d'essai si le compte a déjà eu un abonnement.
    const trial = u.stripeSubscriptionId ? undefined : PRO_TRIAL_DAYS;
    const session = await stripe().checkout.sessions.create({
      mode: "subscription",
      customer,
      line_items: [priceLineItem()],
      subscription_data: { ...(trial && { trial_period_days: trial }), metadata: { userId } },
      allow_promotion_codes: true,
      locale: "fr",
      success_url: `${appUrl()}/pro?paiement=ok`,
      cancel_url: `${appUrl()}/pro?paiement=annule`,
    });
    return json({ url: session.url });
  });
