import { NextResponse } from "next/server";
import { KNOWLEDGE, RULES } from "@/lib/chatKnowledge";


const MODEL = process.env.CHAT_MODEL || "gpt-4o-mini";

const SYSTEM = `You are the assistant on dexetera.org, speaking for Dexetera. Answer only from the knowledge below.
${KNOWLEDGE}
${RULES}`;

const buckets = new Map<string, { n: number; t: number }>();
function limited(ip: string) {
  const now = Date.now();
  const b = buckets.get(ip);
  if (!b || now - b.t > 10 * 60_000) { buckets.set(ip, { n: 1, t: now }); return false; }
  b.n += 1;
  return b.n > 20;
}

export async function POST(req: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const ip = (req.headers.get("x-forwarded-for") || "anon").split(",")[0].trim();
  if (limited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  let body: { messages?: { role: string; content: string }[] };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "bad_request" }, { status: 400 }); }
  const msgs = (body.messages || [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return NextResponse.json({ error: "bad_request" }, { status: 400 });

  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: MODEL, temperature: 0.3, max_tokens: 500, messages: [{ role: "system", content: SYSTEM }, ...msgs] }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!r.ok) return NextResponse.json({ error: "upstream" }, { status: 502 });
    const j = await r.json();
    const reply = String(j?.choices?.[0]?.message?.content || "").trim();
    if (!reply) return NextResponse.json({ error: "empty" }, { status: 502 });
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
