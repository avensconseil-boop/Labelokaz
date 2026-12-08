// Règles commerciales
export const PRO_PRICE_EUR = 29; // par mois, annonces illimitées
export const PRO_TRIAL_DAYS = 60;
export const PRIVATE_MAX_ACTIVE = 3; // annonces en ligne max pour un particulier

const ACTIVE = ["active", "trialing"];

export type BillingFields = { isPro: boolean; subscriptionStatus: string; currentPeriodEnd: Date | null };

/** Un pro peut publier (et ses annonces sont visibles) si son abonnement est actif ou en essai. */
export function proIsActive(u: BillingFields) {
  return ACTIVE.includes(u.subscriptionStatus) && (!u.currentPeriodEnd || u.currentPeriodEnd > new Date());
}

/** Filtre Prisma : vendeurs dont les annonces sont visibles publiquement. */
export const visibleSellerWhere = {
  OR: [{ isPro: false }, { isPro: true, subscriptionStatus: { in: ACTIVE } }],
};

export const STATUS_LABEL: Record<string, string> = {
  none: "Aucun abonnement",
  trialing: "Essai gratuit en cours",
  active: "Actif",
  past_due: "Paiement en retard",
  unpaid: "Impayé",
  canceled: "Résilié",
  incomplete: "Paiement à finaliser",
  incomplete_expired: "Expiré",
  paused: "En pause",
};

/** Vérifie un SIRET (14 chiffres + clé de Luhn ; exception La Poste). */
export function isValidSiret(raw: string) {
  const s = raw.replace(/\s/g, "");
  if (!/^\d{14}$/.test(s)) return false;
  if (s.startsWith("356000000")) return [...s].reduce((a, c) => a + +c, 0) % 5 === 0;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    let d = +s[13 - i];
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return sum % 10 === 0;
}
