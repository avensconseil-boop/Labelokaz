import Link from "next/link";
import { PRO_PRICE_EUR, PRO_TRIAL_DAYS, PRIVATE_MAX_ACTIVE } from "@/lib/plans";

const Item = ({ children }: { children: React.ReactNode }) => <li className="flex gap-2"><span className="text-sky-700">✓</span>{children}</li>;

export default function Tarifs() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-2 text-3xl font-bold">Vendez votre voiture, ou tout votre stock</h1>
      <p className="mb-6 text-slate-600">Deux espaces selon votre profil.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="flex flex-col rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Particulier</h2>
          <p className="my-3 text-4xl font-extrabold">Gratuit</p>
          <ul className="mb-6 space-y-2 text-sm">
            <Item>Jusqu&apos;à {PRIVATE_MAX_ACTIVE} annonces en ligne</Item>
            <Item>10 photos par annonce</Item>
            <Item>Messagerie avec les acheteurs</Item>
            <Item>Favoris et alertes de recherche</Item>
          </ul>
          <Link href="/inscription" className="mt-auto rounded-lg border border-sky-700 py-2 text-center font-semibold text-sky-700">Créer un compte particulier</Link>
        </section>
        <section className="flex flex-col rounded-2xl bg-sky-700 p-6 text-white shadow-sm">
          <h2 className="text-xl font-bold">Professionnel</h2>
          <p className="my-3 text-4xl font-extrabold">{PRO_PRICE_EUR} €<span className="text-base font-medium"> HT/mois</span></p>
          <ul className="mb-6 space-y-2 text-sm">
            <li>✓ {PRO_TRIAL_DAYS} jours d&apos;essai gratuit</li>
            <li>✓ Annonces illimitées</li>
            <li>✓ Badge Pro et fiche entreprise (adresse, téléphone, site)</li>
            <li>✓ Statistiques : vues et contacts</li>
            <li>✓ Sans engagement, résiliable en un clic</li>
          </ul>
          <Link href="/inscription?type=pro" className="mt-auto rounded-lg bg-white py-2 text-center font-semibold text-sky-700">Créer mon espace pro</Link>
        </section>
      </div>
    </div>
  );
}
