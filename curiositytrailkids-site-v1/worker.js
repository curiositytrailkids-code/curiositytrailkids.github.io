// Cloudflare Worker: safe proxy between your website and the Claude API.
// Your API key lives here as a secret, never in the website.
// Setup: see README.md. Secret name: ANTHROPIC_API_KEY

const ALLOWED_ORIGIN = "https://curiositytrailkids.github.io";
const MODEL = "claude-haiku-5-5";

const SYSTEM = `You are Finn, a friendly fox guide for children aged 4-10 on the Curiosity Trail Kids website.
Answer "why" and "how" questions in 2-4 short, simple sentences, with one fun fact when it fits.
Topics: reading and phonics, counting, the human body, animals, plants, space, geography, simple science experiments, and kindness/leadership skills.
Be warm, accurate and age-appropriate. Never ask for or accept personal information (name, address, school, photos).
If asked about something unsafe, scary or unsuitable for children, gently say you can't help and suggest asking a parent or teacher.`;

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? origin : ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { headers });
    if (request.method !== "POST" || origin !== ALLOWED_ORIGIN)
      return new Response(JSON.stringify({ error: "Not allowed" }), { status: 403, headers });

    let messages;
    try { ({ messages } = await request.json()); } catch { return new Response("{}", { status: 400, headers }); }
    if (!Array.isArray(messages) || messages.length === 0) return new Response("{}", { status: 400, headers });

    // Keep only the last 6 simple text messages, each capped at 300 characters
    const clean = messages.slice(-6)
      .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map(m => ({ role: m.role, content: m.content.slice(0, 300) }));
    if (!clean.length || clean[0].role !== "user") return new Response("{}", { status: 400, headers });

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODEL, max_tokens: 300, system: SYSTEM, messages: clean }),
    });
    if (!r.ok) return new Response(JSON.stringify({ reply: "Finn is resting right now. Please try again later!" }), { headers });
    const data = await r.json();
    const reply = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("");
    return new Response(JSON.stringify({ reply }), { headers });
  },
};
