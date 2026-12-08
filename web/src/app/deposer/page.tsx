import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import ListingForm from "@/components/ListingForm";
import Link from "next/link";
import { canPublish } from "@/lib/publishing";

async function Guard() {
  const userId = await getUserId();
  if (!userId) redirect("/connexion");
  const denied = await canPublish(userId);
  if (denied)
    return (
      <div className="space-y-3 rounded-xl bg-amber-50 p-5 text-amber-900">
        <p>{denied.message}</p>
        <Link href={denied.status === 402 ? "/pro" : "/mes-annonces"} className="inline-block rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white">
          {denied.status === 402 ? "Aller à mon Espace Pro" : "Gérer mes annonces"}
        </Link>
      </div>
    );
  return <ListingForm />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">Déposer une annonce</h1>
      <Suspense><Guard /></Suspense>
    </div>
  );
}
