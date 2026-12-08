# Ezy-d Auto

Plateforme d'annonces de voitures d'occasion (fonctionnalités inspirées de la section auto d'un site de petites annonces) : vos propres annonces, pas de récupération de données tierces.

| Dossier   | Contenu |
|-----------|---------|
| `web/`    | Site web + API REST (Next.js 16, Prisma, PostgreSQL) |
| `mobile/` | App Android / iOS (Expo SDK 58, Expo Router) qui consomme la même API |

## Fonctionnalités

- Recherche avec filtres : texte, marque, modèle, prix, année, kilométrage, carburant, boîte, type de véhicule, département, pro/particulier, tri, pagination
- Fiche annonce : photos, critères (puissance, Crit'Air, portes…), description, vendeur, vues, annonces similaires
- Dépôt / modification / suppression d'annonce, photos (upload), statut « vendue »
- Comptes (particulier ou pro), favoris, alertes (recherches sauvegardées + compteur de nouvelles annonces)
- Messagerie acheteur / vendeur avec non-lus

## Lancer le web + l'API

```bash
cd web
npm install
cp .env.example .env          # adapter DATABASE_URL et JWT_SECRET
npx prisma migrate dev        # crée les tables
npm run db:seed               # 120 annonces de démo, comptes demo@example.com / password123
npm run dev                   # http://localhost:3000
```

PostgreSQL rapide avec Docker : `docker run -d -p 5432:5432 -e POSTGRES_USER=auto -e POSTGRES_PASSWORD=auto -e POSTGRES_DB=auto postgres:16`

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

## À prévoir pour la production

- Stockage photos : remplacer le disque local (`web/public/uploads`) par S3 / Cloudinary
- Envoi des alertes par email/push (tâche planifiée qui appelle la logique de `/api/alerts`)
- Géolocalisation (rayon en km), signalement d'annonces, modération, paiement d'options
- `JWT_SECRET` long et aléatoire, `CORS_ORIGIN` restreint
