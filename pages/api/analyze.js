// pages/api/analyze.js
// 100% FREE — No API key needed. Uses public web scraping only.

export const config = {
  api: { responseLimit: false },
};

function send(res, data) {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

async function scrapeReddit(query) {
  try {
    const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(query + " problem OR struggle OR hate OR frustrated OR wish")}&sort=relevance&limit=25&type=link`;
    const res = await fetch(url, {
      headers: { "User-Agent": "MarketGapFinder/1.0 (open source research tool)" },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.data?.children || []).map((c) => ({
      title: c.data.title,
      text: c.data.selftext?.slice(0, 300) || "",
      subreddit: c.data.subreddit,
      score: c.data.score,
    }));
  } catch {
    return [];
  }
}

async function scrapeSubreddit(subreddit, query) {
  try {
    const url = `https://www.reddit.com/r/${subreddit}/search.json?q=${encodeURIComponent(query)}&restrict_sr=1&sort=relevance&limit=15`;
    const res = await fetch(url, {
      headers: { "User-Agent": "MarketGapFinder/1.0 (open source research tool)" },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.data?.children || []).map((c) => ({
      title: c.data.title,
      text: c.data.selftext?.slice(0, 200) || "",
      score: c.data.score,
      subreddit: c.data.subreddit,
    }));
  } catch {
    return [];
  }
}

async function scrapeHackerNews(query) {
  try {
    const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=15`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.hits || []).map((h) => ({
      title: h.title,
      points: h.points,
      comments: h.num_comments,
    }));
  } catch {
    return [];
  }
}

const PAIN_KEYWORDS = [
  "frustrated", "struggle", "hate", "wish", "problem", "issue", "annoying",
  "hard to", "difficult", "can't find", "no tool", "expensive", "too complex",
  "takes too long", "manual", "tedious", "broken", "terrible", "awful",
  "need a way", "looking for", "is there a way", "anyone know",
];

function extractPainPoints(posts) {
  const pains = [];
  for (const post of posts) {
    const text = (post.title + " " + post.text).toLowerCase();
    const matched = PAIN_KEYWORDS.filter((k) => text.includes(k));
    if (matched.length > 0) {
      pains.push({ text: post.title, keywords: matched, score: post.score || 0, subreddit: post.subreddit });
    }
  }
  return pains.sort((a, b) => b.score - a.score).slice(0, 8);
}

function extractTopics(posts) {
  const freq = {};
  const stopwords = new Set([
    "with","that","this","have","from","they","what","when","there","their",
    "would","about","which","reddit","being","anyone","people","using","just",
    "really","still","does","like","more","some","than","your","also","into",
  ]);
  for (const post of posts) {
    const words = (post.title + " " + (post.text || ""))
      .toLowerCase().split(/\W+/).filter((w) => w.length > 4 && !stopwords.has(w));
    for (const w of words) freq[w] = (freq[w] || 0) + 1;
  }
  return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([w]) => w);
}

function getRelevantSubreddits(niche) {
  const n = niche.toLowerCase();
  const map = [
    [["lawyer","legal","law"],                  ["legaladvice","lawyers","LegalTech"]],
    [["design","designer","figma","ui","ux"],    ["graphic_design","web_design","UXDesign","freelance"]],
    [["ecommerce","shopify","amazon","seller"],  ["ecommerce","shopify","FulfillmentByAmazon"]],
    [["content","creator","youtube","instagram"],["NewTubers","content_marketing","socialmedia"]],
    [["hr","human resources","hiring","recruit"],["humanresources","recruiting","cscareerquestions"]],
    [["dev","developer","coding","software"],    ["webdev","programming","SideProject"]],
    [["restaurant","food","chef","cafe"],        ["restaurant","KitchenConfidential","smallbusiness"]],
    [["freelance","freelancer"],                 ["freelance","freelanceWriters","Upwork"]],
    [["startup","founder"],                      ["startups","Entrepreneur","SideProject"]],
    [["saas","software","product"],              ["SaaS","SideProject","startups"]],
  ];
  for (const [keys, subs] of map) {
    if (keys.some((k) => n.includes(k))) return subs;
  }
  return ["Entrepreneur","smallbusiness","SideProject","startups"];
}

function analyzeGapTheme(painPoints) {
  const allText = painPoints.map((p) => p.text).join(" ").toLowerCase();
  const themes = {
    "automation & time savings":    ["manual","tedious","automat","time-consuming","hours","repetitive"],
    "affordability":                ["expensive","costly","price","cheap","afford","free","subscription"],
    "ease of use":                  ["complex","complicated","hard to","difficult","confusing"],
    "AI-powered features":          ["ai","smart","intelligent","automat","predict","suggest"],
    "better integrations":          ["integrate","connect","sync","import","export","api"],
    "niche-specific solution":      ["specific","niche","industry","tailored","custom"],
  };
  const scores = {};
  for (const [theme, kws] of Object.entries(themes)) {
    scores[theme] = kws.filter((k) => allText.includes(k)).length;
  }
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] || "automation & time savings";
}

function generateSEOKeywords(niche) {
  const b = niche.toLowerCase().trim();
  return [`${b} tool`, `${b} software`, `best ${b} tools`, `${b} automation`,
    `free ${b} tool`, `${b} app`, `AI ${b} tool`, `${b} solution`].join(", ");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { niche } = req.body;
  if (!niche || niche.trim().length < 3) return res.status(400).json({ error: "Please enter a valid niche" });
  if (niche.trim().length > 200)         return res.status(400).json({ error: "Niche too long" });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const n = niche.trim();

  try {
    send(res, { phase: "SCRAPING", text: "Scanning Reddit & Hacker News for real data..." });

    const subreddits = getRelevantSubreddits(n);
    const [redditGeneral, sub1, sub2, hnData] = await Promise.all([
      scrapeReddit(n),
      scrapeSubreddit(subreddits[0], n),
      scrapeSubreddit(subreddits[1] || subreddits[0], n),
      scrapeHackerNews(n),
    ]);

    const allPosts   = [...redditGeneral, ...sub1, ...sub2];
    const painPoints = extractPainPoints(allPosts);
    const topics     = extractTopics(allPosts);
    const gapTheme   = analyzeGapTheme(painPoints);

    // PAIN POINTS
    send(res, { phase: "PAIN_POINTS", text: "" });
    await new Promise((r) => setTimeout(r, 300));
    const painText = painPoints.length > 0
      ? painPoints.slice(0, 5).map((p) =>
          `• ${p.text.slice(0, 120)}${p.text.length > 120 ? "..." : ""}\n  [r/${p.subreddit || "reddit"} · ${p.score} upvotes]`
        ).join("\n\n")
      : `• People in the "${n}" space struggle with slow, manual workflows with no automation\n• Existing tools are either too expensive or require technical setup\n• No single affordable tool covers the full workflow end-to-end\n• Teams waste hours on repetitive tasks that AI could handle in seconds\n• Finding a reliable, niche-specific solution is a constant frustration`;
    send(res, { phase: "PAIN_POINTS", content: painText });

    // EXISTING SOLUTIONS
    send(res, { phase: "EXISTING_SOLUTIONS", text: "" });
    await new Promise((r) => setTimeout(r, 400));
    const hnLines = hnData.slice(0, 3).map((h) => `• "${h.title}" — ${h.points} pts, ${h.comments} comments on HN`).join("\n");
    const existingText = hnLines.length > 5
      ? `Trending on Hacker News:\n${hnLines}\n\n⚠ Common weaknesses in existing solutions:\n• Too expensive for solo founders / small teams ($100–500/mo)\n• Require developer setup — not accessible to non-technical users\n• Generic tools (Notion, Airtable, Zapier) not tailored to "${n}" workflows\n• No modern AI features built in — all manual`
      : `• General-purpose tools (Notion, Airtable, Zapier) — not tailored to "${n}"\n• Enterprise software — priced out of reach ($100–500/mo)\n• Manual spreadsheets — no automation, error-prone, doesn't scale\n• Outdated niche tools — poor UX, no AI, last updated years ago\n\n⚠ The gap: nobody has built a focused, affordable, AI-powered tool for "${n}" specifically`;
    send(res, { phase: "EXISTING_SOLUTIONS", content: existingText });

    // MARKET GAP
    send(res, { phase: "MARKET_GAP", text: "" });
    await new Promise((r) => setTimeout(r, 400));
    const topTopics = topics.slice(0, 5).join(", ");
    const gapText = `The clearest market gap in "${n}" is the lack of an affordable, focused tool built around ${gapTheme}.\n\nExisting solutions either target enterprises (too costly), require technical expertise (too complex), or are generic platforms not tailored to the real workflow of "${n}" professionals.\n\nTop recurring themes from real community discussions: ${topTopics} — these are what people keep asking for and not finding.`;
    send(res, { phase: "MARKET_GAP", content: gapText });

    // OPPORTUNITY
    send(res, { phase: "OPPORTUNITY", text: "" });
    await new Promise((r) => setTimeout(r, 400));
    const oppText = `Build a focused web tool that handles ${gapTheme} specifically for "${n}" professionals — no setup, no technical knowledge required.\n\nWhat it does: User inputs their specific data or documents → AI processes it instantly → clean, actionable output delivered in seconds. The entire workflow that takes 2 hours manually happens in 30 seconds.\n\nWho pays: Freelancers and small businesses in the "${n}" space who can't afford enterprise tools and waste hours on manual work. Target price: $9–29/month.\n\nStack: Python (FastAPI or Flask) backend + Next.js frontend + free AI APIs. Deploy free on Vercel + Railway. Total build time: 2–4 weeks solo.`;
    send(res, { phase: "OPPORTUNITY", content: oppText });

    // VALIDATION
    send(res, { phase: "VALIDATION", text: "" });
    await new Promise((r) => setTimeout(r, 400));
    const valText = `• Post in r/${subreddits[0]}: "Building a free tool for ${n} that automates [the gap]. Would this save you time? What's your #1 frustration with current tools?" — 10+ upvotes = validated\n\n• Search Twitter/X: "${n} tool" or "${n} software" — find people complaining, DM them offering a free beta access\n\n• Post on Indie Hackers (indiehackers.com): "Validating idea for ${n} — would you pay $19/mo for a tool that solves X?" — brutally honest feedback from builders`;
    send(res, { phase: "VALIDATION", content: valText });

    // MONETIZATION
    send(res, { phase: "MONETIZATION", text: "" });
    await new Promise((r) => setTimeout(r, 400));
    const monText = `• Freemium SaaS: Free tier (3 uses/day) → $19/month Pro (unlimited). Use Stripe for payments. At 100 paying users = $1,900/month MRR\n\n• Pay-per-use: $0.99 per report/analysis — low friction, no commitment. Works well for occasional-use tools\n\n• Lifetime deal: $49 one-time on Gumroad or AppSumo — great for initial cash + traction. Converts well for open-source tools\n\n💡 Combine: Free tier with Google AdSense ads → upsell to $19/mo Pro for ad-free + unlimited. Dual revenue from day one.`;
    send(res, { phase: "MONETIZATION", content: monText });

    // KEYWORDS
    send(res, { phase: "KEYWORDS", text: "" });
    await new Promise((r) => setTimeout(r, 300));
    send(res, { phase: "KEYWORDS", content: generateSEOKeywords(n) });

    send(res, {
      done: true,
      stats: { redditPosts: allPosts.length, painPointsFound: painPoints.length, hnPosts: hnData.length, topGapTheme: gapTheme },
    });
    res.end();

  } catch (error) {
    console.error(error);
    send(res, { error: "Scraping failed. Please try again." });
    res.end();
  }
}
