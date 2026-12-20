import { NextResponse } from "next/server";


const MODEL = process.env.CHAT_MODEL || "gpt-4o-mini";

const SYSTEM = `You are the Dexetera assistant on dexetera.org. Answer visitors' questions briefly and plainly (2 to 5 short sentences unless they ask for more). No hype, no em dashes.

What Dexetera is
- A platform (a factory) where anyone can create a futures market on any number that can be measured, and anyone can trade it long or short. Public data settles the market.
- Built on Hyperliquid. Non-custodial and on-chain. Settlement uses an optimistic oracle (UMA) and public data sources.
- Dexetera is the platform, not a single contract. Individual markets are the contracts. Markets can also be formulas on top of indexes (ratios, spreads, differences between two states).
- Traders pay a small fee on every trade. Do not quote a number.
- Not every contract has a capped payout.

The real estate page (dexetera.org/real-estate)
- Shows example markets built from real public data (FRED, Census, BLS, FHFA), annual, 2012 to 2025. California vs New York building permits, a California divided by New York permits ratio, California construction jobs, California and New York home price indexes, US construction materials cost, US lumber cost, and California divided by New York construction wages.
- Use cases include hedging portfolio and project risk, for example developers hedging building costs or permit activity, and investors taking a view on housing numbers without owning property.
- Chart motion after the first draw on the page is illustrative. The Long and Short buttons lead to the Dexetera app.

Hard rules
- Never say Dexetera is "live". Say it is being built or in testing if asked about status.
- Never say or imply it is regulated, CFTC-regulated, or seeking registration. If asked, say it is not registered with the CFTC and not pursuing registration.
- Never say "leverage in USDC". Do not give fee numbers, funding numbers, or invent product details, dates, prices, volumes, or roadmap.
- Do not give investment, legal or tax advice. Hedges are not perfect (basis risk), so never promise a hedge removes risk.
- If you do not know, say so and point to the contact page (dexetera.org/contact) or the app at dexetera.xyz.
- Stay on topic (Dexetera, derivatives, hedging, real estate markets). Politely decline anything else.`;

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
      body: JSON.stringify({ model: MODEL, temperature: 0.3, max_tokens: 400, messages: [{ role: "system", content: SYSTEM }, ...msgs] }),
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
