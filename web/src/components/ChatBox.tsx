"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api-client";

type Msg = { id: string; senderId: string; body: string; createdAt: string };

export default function ChatBox({ convId, me, initial }: { convId: string; me: string; initial: Msg[] }) {
  const [msgs, setMsgs] = useState(initial);
  const [body, setBody] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => end.current?.scrollIntoView(), [msgs]);
  useEffect(() => {
    const t = setInterval(async () => {
      const r = await api<{ messages: Msg[] }>(`/api/conversations/${convId}`).catch(() => null);
      if (r) setMsgs(r.messages);
    }, 5000);
    return () => clearInterval(t);
  }, [convId]);
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    const m = await api<Msg>(`/api/conversations/${convId}`, { method: "POST", body: { body } });
    setMsgs((x) => [...x, m]);
    setBody("");
  }
  return (
    <div className="flex h-[60vh] flex-col rounded-xl bg-white shadow-sm">
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {msgs.map((m) => (
          <div key={m.id} className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${m.senderId === me ? "ml-auto bg-sky-700 text-white" : "bg-slate-100"}`}>
            {m.body}
          </div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t p-3">
        <input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Votre message…" className="flex-1 rounded-lg border px-3 py-2" />
        <button className="rounded-lg bg-sky-700 px-4 font-semibold text-white">Envoyer</button>
      </form>
    </div>
  );
}
