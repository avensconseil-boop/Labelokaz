import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import ListingForm from "@/components/ListingForm";

async function Guard() {
  if (!(await getUserId())) redirect("/connexion");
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
