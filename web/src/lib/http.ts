import { ZodError } from "zod";

export const json = (data: unknown, status = 200) => Response.json(data, { status });
export const error = (message: string, status = 400) => Response.json({ error: message }, { status });
export const unauthorized = () => error("Connexion requise", 401);

export function handle(fn: () => Promise<Response>) {
  return fn().catch((e) => {
    if (e instanceof ZodError) return error(e.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", "), 422);
    console.error(e);
    return error("Erreur serveur", 500);
  });
}
