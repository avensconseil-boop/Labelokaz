import { prisma } from "@/lib/db";
import { hashPassword, signToken, setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { error, handle, json } from "@/lib/http";

// accountType "particulier" (gratuit) ou "pro" (fiche entreprise obligatoire, abonnement ensuite)
export const POST = (req: Request) =>
  handle(async () => {
    const data = registerSchema.parse(await req.json());
    const email = data.email.toLowerCase();
    if (await prisma.user.findUnique({ where: { email } })) return error("Email déjà utilisé", 409);
    if (data.accountType === "pro" && (await prisma.company.findUnique({ where: { siret: data.company.siret } })))
      return error("Ce SIRET est déjà associé à un compte", 409);
    const user = await prisma.user.create({
      data: {
        email, name: data.name, phone: data.phone, isPro: data.accountType === "pro",
        passwordHash: await hashPassword(data.password),
        ...(data.accountType === "pro" && { company: { create: data.company } }),
      },
      select: { id: true, email: true, name: true, isPro: true },
    });
    const token = await signToken(user.id);
    await setSessionCookie(token);
    return json({ user, token }, 201);
  });
