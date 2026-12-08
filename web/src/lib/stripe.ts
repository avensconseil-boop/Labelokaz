import Stripe from "stripe";
import { prisma } from "./db";
import { PRO_PRICE_EUR } from "./plans";

let client: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY manquant");
  return (client ??= new Stripe(process.env.STRIPE_SECRET_KEY));
}

export const appUrl = () => process.env.APP_URL ?? "http://localhost:3000";

/** Prix de l'abonnement : STRIPE_PRICE_ID si défini, sinon prix créé à la volée (29 €/mois). */
export function priceLineItem(): Stripe.Checkout.SessionCreateParams.LineItem {
  if (process.env.STRIPE_PRICE_ID) return { price: process.env.STRIPE_PRICE_ID, quantity: 1 };
  return {
    quantity: 1,
    price_data: {
      currency: "eur",
      unit_amount: PRO_PRICE_EUR * 100,
      recurring: { interval: "month" },
      product_data: { name: "Abonnement Pro – annonces illimitées" },
    },
  };
}

export async function ensureCustomer(userId: string) {
  const u = await prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { company: true } });
  if (u.stripeCustomerId) return u.stripeCustomerId;
  const c = await stripe().customers.create({
    email: u.email,
    name: u.company?.name ?? u.name,
    metadata: { userId: u.id, siret: u.company?.siret ?? "" },
    ...(u.company && { address: { line1: u.company.address, postal_code: u.company.zipcode, city: u.company.city, country: "FR" } }),
  });
  await prisma.user.update({ where: { id: userId }, data: { stripeCustomerId: c.id } });
  return c.id;
}

/** Recopie l'état d'un abonnement Stripe sur l'utilisateur. */
export async function syncSubscription(sub: Stripe.Subscription) {
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const end = sub.items.data[0]?.current_period_end;
  await prisma.user.updateMany({
    where: { stripeCustomerId: customerId },
    data: {
      stripeSubscriptionId: sub.id,
      subscriptionStatus: sub.status,
      currentPeriodEnd: end ? new Date(end * 1000) : null,
      cancelAtPeriodEnd: sub.cancel_at_period_end,
    },
  });
}
