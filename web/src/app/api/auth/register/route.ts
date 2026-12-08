import { prisma } from "@/lib/db";
import { hashPassword, signToken, setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { error, handle, json } from "@/lib/http";

export const POST = (req: Request) =>
  handle(async () => {
    const data = registerSchema.parse(await req.json());
    const email = data.email.toLowerCase();
    if (await prisma.user.findUnique({ where: { email } })) return error("Email déjà utilisé", 409);
    const user = await prisma.user.create({
      data: { email, name: data.name, phone: data.phone, isPro: !!data.isPro, passwordHash: await hashPassword(data.password) },
      select: { id: true, email: true, name: true, isPro: true },
    });
    const token = await signToken(user.id);
    await setSessionCookie(token);
    return json({ user, token }, 201);
  });
