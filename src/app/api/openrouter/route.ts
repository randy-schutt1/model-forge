// Server-side OpenRouter proxy.
//
// When OPENROUTER_API_KEY is set in the environment, requests use it and the
// key never touches the client. Otherwise the route accepts a client-forwarded
// key (zero-config fallback for local single-user). GET also reports whether a
// server key is active so the UI can recommend it.

const CHAT_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODELS_URL = "https://openrouter.ai/api/v1/models";

function serverKey(): string | undefined {
  return process.env.OPENROUTER_API_KEY || undefined;
}

export async function GET() {
  const key = serverKey();
  try {
    const res = await fetch(MODELS_URL, {
      headers: key ? { Authorization: `Bearer ${key}` } : {}
    });
    const data = await res.json();
    return Response.json({ ...data, serverKey: Boolean(key) }, { status: res.status });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Catalog fetch failed", serverKey: Boolean(key) },
      { status: 502 }
    );
  }
}

export async function POST(req: Request) {
  let body: { model?: string; messages?: unknown; clientKey?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const key = serverKey() || body.clientKey;
  if (!key) return Response.json({ error: "No API key configured" }, { status: 400 });
  if (!body.model || !body.messages) return Response.json({ error: "model and messages are required" }, { status: 400 });

  try {
    const res = await fetch(CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "HTTP-Referer": "http://localhost:3019",
        "X-Title": "Model Forge"
      },
      body: JSON.stringify({ model: body.model, messages: body.messages, usage: { include: true } })
    });
    const text = await res.text();
    return new Response(text, { status: res.status, headers: { "Content-Type": "application/json" } });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Upstream request failed" }, { status: 502 });
  }
}
