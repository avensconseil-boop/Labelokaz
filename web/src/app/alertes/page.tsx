import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { buildWhere, filtersSchema, filtersToQuery } from "@/lib/search";
import DeleteAlert from "@/components/AlertRow";

async function List() {
  const userId = await getUserId();
  if (!userId) redirect("/connexion");
  const alerts = await prisma.alert.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  if (!alerts.length) return <p className="text-slate-500">Aucune alerte. Lancez une recherche puis cliquez sur « Créer une alerte ».</p>;
  const rows = await Promise.all(alerts.map(async (a) => {
    const f = filtersSchema.parse(a.filters);
    return { a, q: filtersToQuery(f), n: await prisma.listing.count({ where: buildWhere(f, a.lastCheckedAt) }) };
  }));
  return (
    <ul className="space-y-3">
      {rows.map(({ a, q, n }) => (
        <li key={a.id} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
          <div className="flex-1">
            <Link href={`/?${q}`} className="font-semibold text-sky-700">{a.name}</Link>
            <p className="text-xs text-slate-500">{q.replaceAll("&", " · ") || "Toutes les annonces"}</p>
          </div>
          {n > 0 && <span className="rounded-full bg-sky-700 px-2 py-0.5 text-xs text-white">{n} nouvelle{n > 1 ? "s" : ""}</span>}
          <DeleteAlert id={a.id} />
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  return <><h1 className="mb-4 text-2xl font-bold">Mes alertes</h1><Suspense><List /></Suspense></>;
}
