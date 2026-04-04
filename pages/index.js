import { useState, useRef, useEffect } from "react";
import Head from "next/head";
import AdSlot from "../components/AdSlot";

// ─── Section config ────────────────────────────────────────────────────────────
const SECTIONS = [
  { id: "PAIN_POINTS",       icon: "⚡", label: "Pain Points",           color: "#ff4d4d",  desc: "What people are struggling with right now" },
  { id: "EXISTING_SOLUTIONS",icon: "🔍", label: "Existing Solutions",    color: "#ffa500",  desc: "What's out there and why it falls short" },
  { id: "MARKET_GAP",        icon: "🎯", label: "The Market Gap",        color: "#00d4aa",  desc: "The exact underserved opportunity" },
  { id: "OPPORTUNITY",       icon: "🚀", label: "Your Opportunity",      color: "#7c6fff",  desc: "What to build and who pays for it" },
  { id: "VALIDATION",        icon: "🧪", label: "Validate for Free",     color: "#f0c040",  desc: "Prove the idea before writing a line of code" },
  { id: "MONETIZATION",      icon: "💰", label: "Monetization Strategy", color: "#00d4aa",  desc: "Pricing models and revenue paths" },
  { id: "KEYWORDS",          icon: "🔑", label: "SEO Keywords",          color: "#a78bfa",  desc: "High-intent keywords to target" },
];

const SUGGESTIONS = [
  "AI tools for lawyers",
  "freelance designers",
  "e-commerce sellers",
  "HR managers at startups",
  "content creators",
  "remote dev teams",
  "solopreneurs",
  "restaurant owners",
];

const EXAMPLES = [
  { niche: "AI tools for lawyers", gap: "No affordable AI tool that handles Pakistani/South Asian legal document drafting" },
  { niche: "Freelance designers", gap: "No tool that auto-generates client proposals + contracts from a single brief" },
  { niche: "E-commerce sellers", gap: "No AI that writes product listings optimized per marketplace (Amazon vs Shopify vs Etsy)" },
];

// ─── Utility ───────────────────────────────────────────────────────────────────
function parseSection(fullText, sectionId) {
  const regex = new RegExp(`\\[${sectionId}\\]([\\s\\S]*?)(?=\\[|$)`);
  const match = fullText.match(regex);
  return match ? match[1].trim() : null;
}

// ─── Sub-components ────────────────────────────────────────────────────────────
function Cursor() {
  return <span style={{ animation: "blink 0.8s step-end infinite", color: "var(--accent)" }}>▋</span>;
}

function Dots({ color }) {
  return (
    <div style={{ display: "flex", gap: 6, padding: "4px 0" }}>
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          style={{
            display: "inline-block",
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: color,
            animation: `bounce 1s ${delay}ms ease infinite`,
          }}
        />
      ))}
    </div>
  );
}

function KeywordBadges({ text }) {
  const keywords = text.split(",").map((k) => k.trim()).filter(Boolean);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingTop: 4 }}>
      {keywords.map((kw) => (
        <span
          key={kw}
          style={{
            background: "rgba(167,139,250,0.1)",
            border: "1px solid rgba(167,139,250,0.25)",
            borderRadius: 20,
            padding: "4px 12px",
            fontSize: 12,
            color: "#a78bfa",
          }}
        >
          {kw}
        </span>
      ))}
    </div>
  );
}

function SectionCard({ section, content, isActive, isDone }) {
  const [open, setOpen] = useState(false);
  const isStreaming = isActive;

  useEffect(() => {
    if (isActive || isDone) setOpen(true);
  }, [isActive, isDone]);

  const visible = content || isActive;
  if (!visible) return null;

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.02)",
        border: `1px solid ${isActive ? section.color : isDone ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.05)"}`,
        borderRadius: 14,
        overflow: "hidden",
        marginBottom: 12,
        transition: "border-color 0.3s",
        boxShadow: isActive ? `0 0 24px ${section.color}18` : "none",
      }}
    >
      {/* Header */}
      <div
        onClick={() => setOpen((o) => !o)}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 20px",
          cursor: "pointer",
          userSelect: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 20 }}>{section.icon}</span>
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14, color: "#e5e7eb" }}>
              {section.label}
            </div>
            <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 1 }}>{section.desc}</div>
          </div>
          {isActive && (
            <span
              style={{
                fontSize: 9,
                letterSpacing: 2,
                color: section.color,
                border: `1px solid ${section.color}`,
                borderRadius: 20,
                padding: "2px 8px",
                animation: "pulse 1s ease infinite",
                marginLeft: 4,
              }}
            >
              SCANNING
            </span>
          )}
          {isDone && (
            <span
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: "rgba(0,212,170,0.12)",
                color: "var(--accent)",
                fontSize: 11,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginLeft: 4,
              }}
            >
              ✓
            </span>
          )}
        </div>
        <span style={{ fontSize: 10, color: "var(--dim)" }}>{open ? "▲" : "▼"}</span>
      </div>

      {/* Body */}
      {open && (
        <div
          style={{
            padding: "0 20px 20px",
            borderTop: "1px solid rgba(255,255,255,0.04)",
            paddingTop: 16,
          }}
        >
          {isActive && !content && <Dots color={section.color} />}
          {content && (
            <div style={{ fontSize: 13, lineHeight: 1.9, color: "#9ca3af", whiteSpace: "pre-wrap" }}>
              {section.id === "KEYWORDS" ? (
                <KeywordBadges text={content} />
              ) : (
                <>
                  {content}
                  {isStreaming && <Cursor />}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const [niche, setNiche] = useState("");
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState({});
  const [activeSection, setActiveSection] = useState(null);
  const [fullText, setFullText] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState("");
  const [searchCount, setSearchCount] = useState(0);
  const resultsRef = useRef(null);

  const hasResults = Object.keys(sections).length > 0;

  const analyze = async () => {
    if (!niche.trim() || loading) return;

    setLoading(true);
    setIsDone(false);
    setError("");
    setSections({});
    setActiveSection(null);
    setFullText("");

    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche: niche.trim() }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const parsed = JSON.parse(line.slice(6));

            if (parsed.error) throw new Error(parsed.error);

            if (parsed.done) {
              setIsDone(true);
              setActiveSection(null);
              setLoading(false);
              setSearchCount((c) => c + 1);
              continue;
            }

            if (parsed.text) {
              accumulated += parsed.text;
              setFullText(accumulated);

              // Detect which section is being written
              for (const s of SECTIONS) {
                const tag = `[${s.id}]`;
                if (accumulated.includes(tag)) {
                  const content = parseSection(accumulated, s.id);
                  if (content !== null) {
                    setActiveSection(s.id);
                    setSections((prev) => ({ ...prev, [s.id]: content }));
                  }
                }
              }
            }
          } catch (e) {
            if (e.message && e.message !== "Unexpected end of JSON input") {
              setError(e.message);
              setLoading(false);
            }
          }
        }
      }
    } catch (e) {
      setError(e.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Market Gap Finder — Discover Business Opportunities with AI</title>
        <meta
          name="description"
          content="Free AI tool to find market gaps and business opportunities in any niche. Get pain points, existing solutions, validated gaps, and monetization strategies instantly."
        />
        <meta name="keywords" content="market gap finder, business opportunity finder, startup idea generator, niche research tool, AI business ideas, market research tool free" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        {/* Open Graph */}
        <meta property="og:title" content="Market Gap Finder — Find Business Opportunities with AI" />
        <meta property="og:description" content="Free AI tool to discover underserved market gaps in any niche. No signup required." />
        <meta property="og:type" content="website" />

        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Market Gap Finder",
              description: "AI-powered market research tool to find business opportunities and market gaps in any niche",
              applicationCategory: "BusinessApplication",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            }),
          }}
        />
      </Head>

      <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
        {/* BG grid */}
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundImage: `
              radial-gradient(ellipse 80% 40% at 50% -5%, rgba(0,212,170,0.07) 0%, transparent 65%),
              repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(255,255,255,0.015) 39px, rgba(255,255,255,0.015) 40px),
              repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(255,255,255,0.015) 39px, rgba(255,255,255,0.015) 40px)
            `,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />

        <div style={{ position: "relative", zIndex: 1, maxWidth: 800, margin: "0 auto", padding: "48px 20px 100px" }}>

          {/* ── Top Ad ── */}
          <AdSlot slot="1234567890" style={{ marginBottom: 32 }} />

          {/* ── Header ── */}
          <div style={{ textAlign: "center", marginBottom: 56, animation: "fadeUp 0.5s ease both" }}>
            <div style={{ fontSize: 10, letterSpacing: 4, color: "var(--accent)", textTransform: "uppercase", marginBottom: 14 }}>
              // free market research tool
            </div>
            <h1
              style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: "clamp(34px, 7vw, 58px)",
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: -1.5,
                color: "#fff",
                marginBottom: 18,
              }}
            >
              Find Your<br />
              <span style={{ color: "var(--accent)" }}>Market Gap</span>
            </h1>
            <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.8, maxWidth: 500, margin: "0 auto 20px" }}>
              Enter any niche or industry. AI will surface real pain points, expose weaknesses in existing solutions,
              and hand you a concrete, validated business opportunity — free, no signup.
            </p>
            {searchCount > 0 && (
              <div style={{ fontSize: 11, color: "var(--dim)" }}>
                🔍 {searchCount} {searchCount === 1 ? "analysis" : "analyses"} run this session
              </div>
            )}
          </div>

          {/* ── Search Box ── */}
          <div
            style={{
              background: "rgba(255,255,255,0.025)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 18,
              padding: 28,
              marginBottom: 40,
              animation: "fadeUp 0.5s 0.1s ease both",
            }}
          >
            <div style={{ fontSize: 10, letterSpacing: 3, color: "var(--dim)", textTransform: "uppercase", marginBottom: 12 }}>
              // enter niche or industry
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <input
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !loading && analyze()}
                placeholder="e.g. AI tools for lawyers, freelance designers, restaurant owners..."
                disabled={loading}
                style={{
                  flex: 1,
                  minWidth: 200,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.09)",
                  borderRadius: 10,
                  padding: "14px 18px",
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: 14,
                  color: "#fff",
                  outline: "none",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "var(--accent)";
                  e.target.style.boxShadow = "0 0 0 3px rgba(0,212,170,0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "rgba(255,255,255,0.09)";
                  e.target.style.boxShadow = "none";
                }}
              />
              <button
                onClick={analyze}
                disabled={loading || !niche.trim()}
                style={{
                  background: loading ? "rgba(0,212,170,0.3)" : "var(--accent)",
                  color: "#080c10",
                  border: "none",
                  borderRadius: 10,
                  padding: "14px 28px",
                  fontFamily: "'Syne', sans-serif",
                  fontWeight: 700,
                  fontSize: 13,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  cursor: loading || !niche.trim() ? "not-allowed" : "pointer",
                  whiteSpace: "nowrap",
                  transition: "transform 0.15s, box-shadow 0.15s",
                  opacity: !niche.trim() ? 0.4 : 1,
                }}
                onMouseEnter={(e) => { if (!loading && niche.trim()) { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 24px rgba(0,212,170,0.3)"; }}}
                onMouseLeave={(e) => { e.target.style.transform = ""; e.target.style.boxShadow = ""; }}
              >
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ display: "inline-block", width: 12, height: 12, border: "2px solid #080c10", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                    Scanning...
                  </span>
                ) : "Analyze →"}
              </button>
            </div>

            {/* Suggestions */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
              {SUGGESTIONS.map((s) => (
                <span
                  key={s}
                  onClick={() => !loading && setNiche(s)}
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 20,
                    padding: "5px 13px",
                    fontSize: 11,
                    color: "var(--muted)",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) => { e.target.style.background = "rgba(0,212,170,0.07)"; e.target.style.borderColor = "rgba(0,212,170,0.25)"; e.target.style.color = "var(--accent)"; }}
                  onMouseLeave={(e) => { e.target.style.background = "rgba(255,255,255,0.03)"; e.target.style.borderColor = "rgba(255,255,255,0.06)"; e.target.style.color = "var(--muted)"; }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* ── Error ── */}
          {error && (
            <div style={{ background: "rgba(255,77,77,0.08)", border: "1px solid rgba(255,77,77,0.3)", borderRadius: 10, padding: "14px 18px", color: "#ff4d4d", fontSize: 13, marginBottom: 20 }}>
              ⚠ {error}
            </div>
          )}

          {/* ── Results ── */}
          <div ref={resultsRef}>
            {(hasResults || loading) && (
              <div style={{ animation: "fadeUp 0.4s ease both" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                  <span style={{ fontSize: 11, letterSpacing: 3, color: "var(--dim)", textTransform: "uppercase" }}>Analysis</span>
                  <span style={{ fontSize: 11, color: "var(--accent)", background: "rgba(0,212,170,0.08)", border: "1px solid rgba(0,212,170,0.2)", borderRadius: 20, padding: "3px 12px" }}>
                    {niche}
                  </span>
                  {loading && (
                    <span style={{ fontSize: 11, color: "var(--muted)" }}>
                      <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "var(--accent)", animation: "pulse 1s ease infinite", marginRight: 6 }} />
                      Live analysis...
                    </span>
                  )}
                </div>

                {SECTIONS.map((section) => (
                  <SectionCard
                    key={section.id}
                    section={section}
                    content={sections[section.id]}
                    isActive={activeSection === section.id && loading}
                    isDone={!!sections[section.id] && !loading}
                  />
                ))}

                {/* ── Mid Ad (shown after results load) ── */}
                {isDone && (
                  <AdSlot slot="0987654321" style={{ margin: "28px 0" }} />
                )}

                {/* ── Done banner ── */}
                {isDone && (
                  <div
                    style={{
                      marginTop: 8,
                      background: "linear-gradient(135deg, rgba(0,212,170,0.06), rgba(124,111,255,0.06))",
                      border: "1px solid rgba(0,212,170,0.2)",
                      borderRadius: 14,
                      padding: "28px 24px",
                      textAlign: "center",
                      animation: "fadeUp 0.4s ease both",
                    }}
                  >
                    <div style={{ fontSize: 28, marginBottom: 10 }}>🎯</div>
                    <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 8 }}>
                      Gap Identified
                    </h3>
                    <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 24, lineHeight: 1.7 }}>
                      You now have a validated market opportunity with a clear build path.<br />
                      Try another niche to compare opportunities.
                    </p>
                    <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                      <button
                        onClick={() => { setSections({}); setIsDone(false); setNiche(""); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                        style={{ background: "transparent", border: "1px solid rgba(0,212,170,0.4)", color: "var(--accent)", borderRadius: 8, padding: "10px 22px", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, cursor: "pointer" }}
                      >
                        ↩ Analyze another niche
                      </button>
                      <button
                        onClick={() => { const text = Object.entries(sections).map(([k, v]) => `## ${k}\n${v}`).join("\n\n"); const blob = new Blob([`# Market Gap Analysis: ${niche}\n\n${text}`], { type: "text/markdown" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `market-gap-${niche.replace(/\s+/g, "-").toLowerCase()}.md`; a.click(); }}
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "#9ca3af", borderRadius: 8, padding: "10px 22px", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, cursor: "pointer" }}
                      >
                        ↓ Export as Markdown
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Examples (shown when no results) ── */}
          {!hasResults && !loading && (
            <div style={{ marginTop: 16, animation: "fadeUp 0.5s 0.2s ease both" }}>
              <div style={{ fontSize: 10, letterSpacing: 3, color: "var(--dim)", textTransform: "uppercase", marginBottom: 16 }}>
                // example gaps found
              </div>
              {EXAMPLES.map((ex) => (
                <div
                  key={ex.niche}
                  onClick={() => setNiche(ex.niche)}
                  style={{
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 10,
                    padding: "14px 18px",
                    marginBottom: 10,
                    cursor: "pointer",
                    transition: "border-color 0.2s",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 12,
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = "rgba(0,212,170,0.3)"}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"}
                >
                  <div>
                    <div style={{ fontSize: 12, color: "var(--accent)", marginBottom: 4, fontFamily: "'Syne', sans-serif", fontWeight: 600 }}>{ex.niche}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.5 }}>{ex.gap}</div>
                  </div>
                  <span style={{ fontSize: 11, color: "var(--dim)", whiteSpace: "nowrap" }}>Try →</span>
                </div>
              ))}
            </div>
          )}

          {/* ── How it works ── */}
          {!hasResults && !loading && (
            <div
              style={{
                marginTop: 56,
                borderTop: "1px solid rgba(255,255,255,0.05)",
                paddingTop: 48,
                animation: "fadeUp 0.5s 0.3s ease both",
              }}
            >
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, color: "#fff", marginBottom: 8, textAlign: "center" }}>
                How It Works
              </h2>
              <p style={{ fontSize: 12, color: "var(--muted)", textAlign: "center", marginBottom: 36 }}>
                From niche to validated business idea in 30 seconds
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                {[
                  { step: "01", title: "Enter a Niche", desc: "Type any industry, profession, or market segment you're curious about." },
                  { step: "02", title: "AI Scans Deep", desc: "Claude analyzes pain points, existing tools, pricing, and community complaints." },
                  { step: "03", title: "Gap Identified", desc: "Get the exact underserved problem nobody is solving well right now." },
                  { step: "04", title: "Build & Monetize", desc: "Get a concrete product idea with validation steps and pricing strategy." },
                ].map(({ step, title, desc }) => (
                  <div
                    key={step}
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: "1px solid rgba(255,255,255,0.05)",
                      borderRadius: 12,
                      padding: 20,
                    }}
                  >
                    <div style={{ fontSize: 10, letterSpacing: 2, color: "var(--accent)", marginBottom: 8 }}>{step}</div>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14, color: "#e5e7eb", marginBottom: 6 }}>{title}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.6 }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Bottom Ad ── */}
          <AdSlot slot="1122334455" style={{ marginTop: 48 }} />

          {/* ── Footer ── */}
          <footer style={{ marginTop: 48, textAlign: "center", fontSize: 11, color: "var(--dim)", borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: 24 }}>
            <p>Market Gap Finder — Free AI-powered business research tool</p>
            <p style={{ marginTop: 6 }}>
              <a href="https://github.com/yourusername/market-gap-finder" style={{ color: "var(--dim)" }}>
                ⭐ Open Source on GitHub
              </a>
              {" · "}
              <span>No signup · No data stored · Free forever</span>
            </p>
          </footer>
        </div>
      </div>
    </>
  );
}
