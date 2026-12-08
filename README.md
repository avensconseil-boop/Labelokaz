# Labelokaz

Plateforme d'annonces de voitures d'occasion (fonctionnalités inspirées de la section auto d'un site de petites annonces) : vos propres annonces, pas de récupération de données tierces.

| Dossier   | Contenu |
|-----------|---------|
| `web/`    | Site web + API REST (Next.js 16, Prisma, PostgreSQL) |
| `mobile/` | App Android / iOS (Expo SDK 58, Expo Router) qui consomme la même API |

## Fonctionnalités

- Recherche avec filtres : texte, marque, modèle, prix, année, kilométrage, carburant, boîte, type de véhicule, département, pro/particulier, tri, pagination
- Fiche annonce : photos, critères (puissance, Crit'Air, portes…), description, vendeur, vues, annonces similaires
- Dépôt / modification / suppression d'annonce, photos (upload), statut « vendue »
- **Deux espaces** : Particulier (gratuit, 3 annonces en ligne max) et Professionnel (fiche entreprise avec SIRET vérifié, 29 € HT/mois via Stripe, 60 jours d'essai, annonces illimitées, statistiques). Les annonces d'un pro sans abonnement actif sont masquées.
- Favoris, alertes (recherches sauvegardées + compteur de nouvelles annonces)
- Messagerie acheteur / vendeur avec non-lus

## Lancer le web + l'API

```bash
cd web
npm install
cp .env.example .env          # adapter DATABASE_URL et JWT_SECRET
npx prisma migrate dev        # crée les tables
npm run db:seed               # 120 annonces de démo, comptes demo@example.com (particulier) et garage@example.com (pro en essai), mot de passe password123
npm run dev                   # http://localhost:3000
```

PostgreSQL rapide avec Docker : `docker run -d -p 5432:5432 -e POSTGRES_USER=auto -e POSTGRES_PASSWORD=auto -e POSTGRES_DB=auto postgres:16`

## Paiement des pros (Stripe)

1. Créez un compte sur stripe.com et récupérez la clé secrète de test (`sk_test_…`) → `STRIPE_SECRET_KEY`.
2. Activez la carte et le prélèvement SEPA dans Paramètres › Moyens de paiement, et le portail client dans Paramètres › Billing › Portail client.
3. Webhook : en local `stripe listen --forward-to localhost:3000/api/stripe/webhook` (donne `whsec_…` → `STRIPE_WEBHOOK_SECRET`). En production, déclarez `https://votre-site/api/stripe/webhook` avec les événements `checkout.session.completed` et `customer.subscription.created/updated/deleted`.
4. Optionnel : créez un produit « Abonnement Pro » à 29 €/mois et mettez son ID dans `STRIPE_PRICE_ID`.

Les règles (prix, durée d'essai, limite particuliers) sont dans `web/src/lib/plans.ts`.

Sur iPhone, Apple impose ses propres paiements pour vendre un abonnement dans une app : l'app mobile affiche donc seulement le statut, et l'abonnement se prend sur le site.

## Lancer l'app mobile

```bash
cd mobile
npm install
EXPO_PUBLIC_API_URL=http://<IP-de-votre-ordi>:3000 npx expo start
```

Scannez le QR code avec Expo Go (Android/iOS). Sur téléphone, `localhost` ne marche pas : mettez l'IP locale de l'ordinateur qui fait tourner `web/`.

## API (utilisée par le web et le mobile)

Auth : cookie httpOnly (web) ou `Authorization: Bearer <token>` (mobile, token renvoyé par login/register).

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Inscription / connexion → `{ user, token }` |
| GET | `/api/auth/me` | Utilisateur courant |
| GET | `/api/listings?brand=&model=&priceMin=&priceMax=&yearMin=&kmMax=&fuel=diesel,essence&gearbox=&vehicleType=&department=&sellerType=&q=&sort=&page=` | Recherche |
| POST | `/api/listings` | Déposer |
| GET/PATCH/DELETE | `/api/listings/:id` | Détail / modifier / supprimer |
| GET | `/api/listings/mine` | Mes annonces |
| GET/POST, DELETE | `/api/favorites`, `/api/favorites/:listingId` | Favoris |
| GET/POST, DELETE | `/api/alerts`, `/api/alerts/:id` | Alertes |
| GET | `/api/alerts/:id/matches` | Nouvelles annonces d'une alerte |
| GET/POST | `/api/conversations` | Liste / contacter un vendeur |
| GET/POST | `/api/conversations/:id` | Messages / répondre |
| POST | `/api/upload` (multipart `files`) | Photos → URLs |
| GET | `/api/meta` | Référentiels (marques, carburants…) |
| POST | `/api/billing/checkout` | Pro : URL de paiement Stripe (essai 60 j) |
| POST | `/api/billing/portal` | Pro : URL du portail (carte, factures, résiliation) |
| POST | `/api/stripe/webhook` | Synchronise l'abonnement depuis Stripe |

## À prévoir pour la production

- Stockage photos : remplacer le disque local (`web/public/uploads`) par S3 / Cloudinary
- Facturation : TVA (Stripe Tax), mentions légales sur les factures
- Envoi des alertes par email/push (tâche planifiée qui appelle la logique de `/api/alerts`)
- Géolocalisation (rayon en km), signalement d'annonces, modération, paiement d'options
- `JWT_SECRET` long et aléatoire, `CORS_ORIGIN` restreint
