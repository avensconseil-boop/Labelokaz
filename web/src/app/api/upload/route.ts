import { getUserId } from "@/lib/auth";
import { error, json, unauthorized } from "@/lib/http";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX = 8 * 1024 * 1024;

// Stockage local (dev). En production : remplacer par S3 / Cloudinary.
export async function POST(req: Request) {
  if (!(await getUserId(req))) return unauthorized();
  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (!files.length) return error("Aucun fichier");
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const urls: string[] = [];
  for (const f of files.slice(0, 10)) {
    const ext = TYPES[f.type];
    if (!ext) return error(`Format non supporté : ${f.type}`);
    if (f.size > MAX) return error("Image trop lourde (8 Mo max)");
    const name = `${randomUUID()}.${ext}`;
    await writeFile(path.join(dir, name), Buffer.from(await f.arrayBuffer()));
    urls.push(`/uploads/${name}`);
  }
  return json({ urls }, 201);
}
