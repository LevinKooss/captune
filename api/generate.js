export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Use POST" });
  }

  if (!process.env.OPENAI_API_KEY) {
  return res.status(500).json({
    error: "Missing API key on server.",
    items: []
  });
}

  try {
    const { platform = "instagram", description = "", count: c, n } = req.body || {};
    const count = Number.isInteger(c) ? c : (Number.isInteger(n) ? n : 3);

    const system = `You generate social captions. Output strictly valid JSON:
{"items":[{"hook":string,"caption":string,"hashtags":string[]}]}
Rules:
- Tailor tone to platform.
- Hook <= 12 words. Caption 1–3 sentences. 
- 5–10 hashtags, lowercase, no spaces. No extra text.`;

    const user = `platform: ${platform}
count: ${count}
description: ${description}
Return exactly {"items":[...]} only.`;

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });

    if (!r.ok) return res.status(502).json({ error: `OpenAI ${r.status}`, detail: await r.text() });

    const data = await r.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
    return res.status(200).json({ items: Array.isArray(parsed.items) ? parsed.items : [] });
  } catch (err) {
    return res.status(500).json({ error: String(err) });
  }
}
