import Link from "next/link";
import { euro, km, ago } from "@/lib/format";
import { FUELS, GEARBOXES, labelOf } from "@/lib/constants";

export type Card = {
  id: string; title: string; price: number; year: number; mileage: number; fuel: string; gearbox: string;
  city: string; zipcode: string; images: string[]; createdAt: Date | string; seller: { isPro: boolean };
};

export function CarImage({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={`object-cover bg-slate-100 ${className}`} />
  ) : (
    <div className={`flex items-center justify-center bg-slate-100 text-slate-400 text-4xl ${className}`}>🚗</div>
  );
}

export default function ListingCard({ l }: { l: Card }) {
  return (
    <Link href={`/annonces/${l.id}`} className="flex gap-4 rounded-xl bg-white p-3 shadow-sm hover:shadow-md transition">
      <CarImage src={l.images[0]} alt={l.title} className="h-32 w-44 shrink-0 rounded-lg" />
      <div className="flex min-w-0 flex-col">
        <h3 className="truncate font-semibold">{l.title}</h3>
        <p className="text-lg font-bold text-sky-700">{euro(l.price)}</p>
        <p className="text-sm text-slate-600">
          {l.year} · {km(l.mileage)} · {labelOf(FUELS, l.fuel)} · {labelOf(GEARBOXES, l.gearbox)}
        </p>
        <p className="mt-auto text-xs text-slate-500">
          {l.seller.isPro && <span className="mr-2 rounded bg-slate-800 px-1.5 py-0.5 text-white">Pro</span>}
          {l.city} {l.zipcode} · {ago(l.createdAt)}
        </p>
      </div>
    </Link>
  );
}
