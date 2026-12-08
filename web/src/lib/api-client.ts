"use client";
export async function api<T = unknown>(url: string, init?: Omit<RequestInit, "body"> & { body?: BodyInit | object }): Promise<T> {
  const isForm = init?.body instanceof FormData;
  const res = await fetch(url, {
    ...init,
    headers: isForm ? init?.headers : { "Content-Type": "application/json", ...init?.headers },
    body: init?.body && !isForm && typeof init.body === "object" ? JSON.stringify(init.body) : (init?.body as BodyInit),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Erreur ${res.status}`);
  return data as T;
}
