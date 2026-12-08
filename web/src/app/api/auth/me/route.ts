import { getCurrentUser } from "@/lib/auth";
import { json, unauthorized } from "@/lib/http";

export async function GET(req: Request) {
  const user = await getCurrentUser(req);
  return user ? json({ user }) : unauthorized();
}
