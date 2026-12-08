import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "./db";

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET ?? "dev-secret");
export const COOKIE = "session";

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 10);
}
export async function checkPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function signToken(userId: string) {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret());
}

async function verify(token?: string | null): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

/** Web : cookie httpOnly. Mobile : header Authorization: Bearer <token>. */
export async function getUserId(req?: Request): Promise<string | null> {
  const auth = req?.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return verify(auth.slice(7));
  const store = await cookies();
  return verify(store.get(COOKIE)?.value);
}

export async function getCurrentUser(req?: Request) {
  const id = await getUserId(req);
  if (!id) return null;
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true, email: true, name: true, phone: true, isPro: true,
      subscriptionStatus: true, currentPeriodEnd: true, cancelAtPeriodEnd: true, company: true,
    },
  });
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}
