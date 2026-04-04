// pages/api/analyze.js
// Server-side: API key is hidden from users, rate limiting handled here

export const config = {
  api: { responseLimit: false },
};

const SYSTEM_PROMPT = `You are a world-class startup market researcher and business strategist. 
You identify real, monetizable market gaps with surgical precision.
You think like a lean startup founder: validate fast, build small, charge immediately.
Always be specific, never generic. Give actionable, concrete insights.`;

const buildPrompt = (niche) => `Analyze the market niche: "${niche}"

Respond in EXACTLY this structured format. Use these exact section tags. Be specific and sharp.

[PAIN_POINTS]
Identify 5 specific, concrete pain points real people face in this niche right now. Each pain point should be a problem people would pay to solve. Start each with •

[EXISTING_SOLUTIONS]
List 3-4 existing products/services solving these problems. For each, name it, describe what it does, and identify its critical weakness or gap. Start each with •

[MARKET_GAP]
Identify the single clearest market gap — the specific underserved problem that existing solutions fail to address well. Be precise and specific. 2-3 sentences max.

[OPPORTUNITY]
Describe a concrete product a solo Python developer could build to fill this gap using AI. What exactly does it do? Who pays for it (B2B or B2C)? What's the unfair advantage of using AI here vs traditional solutions? 3-4 sentences.

[VALIDATION]
Give 3 free ways to validate this idea before building anything. Be specific: which subreddits, which communities, what exactly to post/ask. Start each with •

[MONETIZATION]
Give 3 monetization strategies with realistic price points for this specific opportunity. Include a freemium/free tier suggestion for growth. Start each with •

[KEYWORDS]
List 8 high-intent search keywords people would use to find this tool. These are for SEO. Comma-separated, no bullets.`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { niche } = req.body;

  if (!niche || typeof niche !== "string" || niche.trim().length < 3) {
    return res.status(400).json({ error: "Please enter a valid niche (min 3 characters)" });
  }

  if (niche.trim().length > 200) {
    return res.status(400).json({ error: "Niche too long (max 200 characters)" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server configuration error. Please try again later." });
  }

  // Set up streaming response
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-beta": "messages-2023-12-15",
      },
      body: JSON.stringify({
        model: "claude-3-5-haiku-20241022", // Fast + cheap for high traffic
        max_tokens: 2000,
        stream: true,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: buildPrompt(niche) }],
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      res.write(`data: ${JSON.stringify({ error: err.error?.message || "API error" })}\n\n`);
      return res.end();
    }

    // Stream the response chunks
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === "content_block_delta" && parsed.delta?.text) {
              res.write(`data: ${JSON.stringify({ text: parsed.delta.text })}\n\n`);
            }
          } catch (_) {}
        }
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error) {
    console.error("Analysis error:", error);
    res.write(`data: ${JSON.stringify({ error: "Analysis failed. Please try again." })}\n\n`);
    res.end();
  }
}
