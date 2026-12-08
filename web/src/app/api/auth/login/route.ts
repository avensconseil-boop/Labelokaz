import { prisma } from "@/lib/db";
import { checkPassword, signToken, setSessionCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { error, handle, json } from "@/lib/http";

export const POST = (req: Request) =>
  handle(async () => {
    const { email, password } = loginSchema.parse(await req.json());
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !(await checkPassword(password, user.passwordHash))) return error("Identifiants invalides", 401);
    const token = await signToken(user.id);
    await setSessionCookie(token);
    return json({ user: { id: user.id, email: user.email, name: user.name, isPro: user.isPro }, token });
  });
