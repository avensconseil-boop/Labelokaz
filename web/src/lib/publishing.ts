import { prisma } from "./db";
import { PRIVATE_MAX_ACTIVE, proIsActive } from "./plans";

/** Vérifie qu'un utilisateur peut mettre une annonce de plus en ligne. Renvoie un message d'erreur ou null. */
export async function canPublish(userId: string, excludeListingId?: string): Promise<{ status: number; message: string } | null> {
  const u = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (u.isPro) {
    return proIsActive(u) ? null : { status: 402, message: "Abonnement Pro requis pour publier. Activez-le dans votre Espace Pro." };
  }
  const active = await prisma.listing.count({ where: { sellerId: userId, status: "active", ...(excludeListingId && { id: { not: excludeListingId } }) } });
  return active >= PRIVATE_MAX_ACTIVE
    ? { status: 403, message: `Limite de ${PRIVATE_MAX_ACTIVE} annonces en ligne atteinte pour un particulier. Marquez une annonce comme vendue ou supprimez-la.` }
    : null;
}
