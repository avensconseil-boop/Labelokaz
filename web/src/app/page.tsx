import { Suspense } from "react";
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import SearchFilters from "@/components/SearchFilters";
import SortSelect from "@/components/SortSelect";
import AlertButton from "@/components/AlertButton";
import { parseFilters, searchListings } from "@/lib/search";

type SP = Promise<Record<string, string | string[] | undefined>>;

async function Results({ searchParams }: { searchParams: SP }) {
  const raw = await searchParams;
  let filters;
  try { filters = parseFilters(raw); } catch { filters = parseFilters({}); }
  const r = await searchListings(filters);
  const pageUrl = (p: number) => {
    const q = new URLSearchParams(Object.entries(raw).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : [])));
    q.set("page", String(p));
    return `/?${q}`;
  };
  return (
    <>
      <p className="mb-3 text-sm text-slate-600">{r.total.toLocaleString("fr-FR")} annonce{r.total > 1 ? "s" : ""}</p>
      <div className="space-y-3">
        {r.items.map((l) => <ListingCard key={l.id} l={l} />)}
        {!r.items.length && <p className="rounded-xl bg-white p-8 text-center text-slate-500">Aucune annonce ne correspond à votre recherche.</p>}
      </div>
      {r.pages > 1 && (
        <nav className="mt-6 flex justify-center gap-2">
          {r.page > 1 && <Link href={pageUrl(r.page - 1)} className="rounded border bg-white px-3 py-1">‹ Précédent</Link>}
          <span className="px-3 py-1 text-sm">Page {r.page} / {r.pages}</span>
          {r.page < r.pages && <Link href={pageUrl(r.page + 1)} className="rounded border bg-white px-3 py-1">Suivant ›</Link>}
        </nav>
      )}
    </>
  );
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="grid gap-6 md:grid-cols-[320px_1fr]">
      <aside><Suspense><SearchFilters /></Suspense></aside>
      <section>
        <div className="mb-4 flex items-center gap-3">
          <h1 className="text-2xl font-bold">Voitures d&apos;occasion</h1>
          <div className="ml-auto flex gap-2"><Suspense><AlertButton /><SortSelect /></Suspense></div>
        </div>
        <Suspense fallback={<p className="text-slate-500">Chargement…</p>}>
          <Results searchParams={searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
