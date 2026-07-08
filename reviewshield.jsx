import { useState, useEffect, useRef } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis } from "recharts";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const C = {
  bg: "#0A0F1E",
  bgCard: "#111827",
  bgGlass: "rgba(255,255,255,0.04)",
  bgGlassBorder: "rgba(255,255,255,0.08)",
  primary: "#6366F1",
  primaryLight: "#818CF8",
  teal: "#06B6D4",
  tealDim: "rgba(6,182,212,0.15)",
  genuine: "#10B981",
  genuineDim: "rgba(16,185,129,0.15)",
  suspicious: "#F59E0B",
  suspiciousDim: "rgba(245,158,11,0.15)",
  fake: "#F43F5E",
  fakeDim: "rgba(244,63,94,0.15)",
  text: "#F8FAFC",
  textMuted: "#94A3B8",
  textDim: "#475569",
  border: "rgba(255,255,255,0.08)",
  borderHover: "rgba(255,255,255,0.15)",
};

// ─── UTILITY STYLES ──────────────────────────────────────────────────────────
const s = {
  page: { minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Inter', sans-serif", display: "flex" },
  sidebar: { width: 240, background: C.bgCard, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 100 },
  sidebarLogo: { padding: "20px 20px 16px", borderBottom: `1px solid ${C.border}` },
  sidebarNav: { flex: 1, padding: "12px 8px", overflowY: "auto" },
  main: { marginLeft: 240, flex: 1, padding: "32px", minHeight: "100vh" },
  card: { background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 },
  glassCard: { background: C.bgGlass, backdropFilter: "blur(12px)", border: `1px solid ${C.bgGlassBorder}`, borderRadius: 16, padding: 24 },
  h1: { fontSize: 28, fontWeight: 700, color: C.text, margin: 0 },
  h2: { fontSize: 20, fontWeight: 600, color: C.text, margin: 0 },
  h3: { fontSize: 15, fontWeight: 600, color: C.text, margin: 0 },
  label: { fontSize: 12, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 500 },
  muted: { color: C.textMuted, fontSize: 14 },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },
  grid3: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 },
  flex: { display: "flex", alignItems: "center" },
  flexBetween: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  badge: (color, bg) => ({ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, color, background: bg }),
  btn: (bg, color) => ({ padding: "10px 20px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 14, background: bg, color: color || "#fff", transition: "opacity 0.2s" }),
  input: { width: "100%", background: "rgba(255,255,255,0.05)", border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", color: C.text, fontSize: 14, outline: "none", fontFamily: "'Inter', sans-serif", boxSizing: "border-box" },
  textarea: { width: "100%", background: "rgba(255,255,255,0.05)", border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 14px", color: C.text, fontSize: 14, outline: "none", fontFamily: "'Inter', sans-serif", resize: "vertical", boxSizing: "border-box" },
  select: { background: "rgba(255,255,255,0.05)", border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", color: C.text, fontSize: 14, outline: "none", fontFamily: "'Inter', sans-serif" },
  progressBar: (pct, color) => ({ height: 6, borderRadius: 3, background: `rgba(255,255,255,0.06)`, position: "relative", overflow: "hidden" }),
  progressFill: (pct, color) => ({ position: "absolute", left: 0, top: 0, height: "100%", width: `${pct}%`, background: color, borderRadius: 3, transition: "width 1s ease" }),
  statCard: (accent) => ({ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, borderLeft: `3px solid ${accent}` }),
  navItem: (active) => ({ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: active ? 600 : 400, color: active ? C.primaryLight : C.textMuted, background: active ? "rgba(99,102,241,0.12)" : "transparent", transition: "all 0.15s", marginBottom: 2 }),
  navSection: { fontSize: 11, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.1em", padding: "16px 12px 6px", fontWeight: 600 },
  shieldRing: { position: "relative", width: 140, height: 140, margin: "0 auto" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  th: { textAlign: "left", padding: "10px 12px", fontSize: 11, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", borderBottom: `1px solid ${C.border}`, fontWeight: 600 },
  td: { padding: "12px 12px", borderBottom: `1px solid rgba(255,255,255,0.04)`, color: C.text, fontSize: 14 },
  tag: (color) => ({ display: "inline-block", padding: "2px 8px", borderRadius: 4, fontSize: 12, fontWeight: 600, background: `${color}22`, color }),
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const monthlyData = [
  { month: "Jan", genuine: 42, suspicious: 18, fake: 8 },
  { month: "Feb", genuine: 56, suspicious: 22, fake: 12 },
  { month: "Mar", genuine: 61, suspicious: 19, fake: 9 },
  { month: "Apr", genuine: 48, suspicious: 31, fake: 15 },
  { month: "May", genuine: 74, suspicious: 25, fake: 11 },
  { month: "Jun", genuine: 89, suspicious: 29, fake: 18 },
];

const sentimentData = [
  { name: "Positive", value: 54, color: C.genuine },
  { name: "Neutral", value: 28, color: C.suspicious },
  { name: "Negative", value: 18, color: C.fake },
];

const modelData = [
  { metric: "Accuracy", value: 94.2 },
  { metric: "Precision", value: 91.8 },
  { metric: "Recall", value: 89.5 },
  { metric: "F1 Score", value: 90.6 },
  { metric: "AUC-ROC", value: 96.1 },
];

const flaggedReviews = [
  { id: "RV-001", text: "Best product ever!!! AMAZING!!!", source: "Amazon", score: 0.92, status: "fake", date: "2024-06-10" },
  { id: "RV-002", text: "This changed my life completely...", source: "Flipkart", score: 0.67, status: "suspicious", date: "2024-06-09" },
  { id: "RV-003", text: "Decent quality, arrived on time.", source: "Meesho", score: 0.12, status: "genuine", date: "2024-06-09" },
  { id: "RV-004", text: "Do NOT buy this trash product", source: "Amazon", score: 0.81, status: "fake", date: "2024-06-08" },
  { id: "RV-005", text: "Good value for money, works well", source: "Flipkart", score: 0.15, status: "genuine", date: "2024-06-08" },
];

const nlpKeywords = [
  { word: "amazing", freq: 128, sentiment: "positive" },
  { word: "worst", freq: 94, sentiment: "negative" },
  { word: "fake", freq: 87, sentiment: "negative" },
  { word: "genuine", freq: 76, sentiment: "positive" },
  { word: "scam", freq: 65, sentiment: "negative" },
  { word: "excellent", freq: 61, sentiment: "positive" },
  { word: "broken", freq: 58, sentiment: "negative" },
  { word: "perfect", freq: 52, sentiment: "positive" },
];

const etlSteps = [
  { name: "Data Ingestion", status: "success", records: "12,450", time: "1.2s" },
  { name: "Tokenization", status: "success", records: "12,450", time: "0.8s" },
  { name: "Stopword Removal", status: "success", records: "12,450", time: "0.3s" },
  { name: "Vectorization", status: "running", records: "9,210", time: "2.1s" },
  { name: "Model Inference", status: "pending", records: "—", time: "—" },
  { name: "Result Storage", status: "pending", records: "—", time: "—" },
];

const cloudMetrics = [
  { time: "00:00", requests: 240, latency: 45 },
  { time: "04:00", requests: 120, latency: 38 },
  { time: "08:00", requests: 480, latency: 62 },
  { time: "12:00", requests: 890, latency: 88 },
  { time: "16:00", requests: 720, latency: 71 },
  { time: "20:00", requests: 560, latency: 55 },
];

// ─── REUSABLE COMPONENTS ─────────────────────────────────────────────────────
function StatCard({ label, value, sub, accent, icon }) {
  return (
    <div style={s.statCard(accent)}>
      <div style={{ ...s.flexBetween, marginBottom: 12 }}>
        <span style={s.label}>{label}</span>
        <span style={{ fontSize: 20 }}>{icon}</span>
      </div>
      <div style={{ fontSize: 32, fontWeight: 700, color: C.text, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ ...s.muted, marginTop: 6, fontSize: 12 }}>{sub}</div>}
    </div>
  );
}

function SectionHeader({ title, sub, action }) {
  return (
    <div style={{ ...s.flexBetween, marginBottom: 24 }}>
      <div>
        <h2 style={s.h2}>{title}</h2>
        {sub && <p style={{ ...s.muted, marginTop: 4 }}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

function Badge({ status }) {
  const map = {
    genuine: [C.genuine, C.genuineDim],
    suspicious: [C.suspicious, C.suspiciousDim],
    fake: [C.fake, C.fakeDim],
    success: [C.genuine, C.genuineDim],
    running: [C.teal, C.tealDim],
    pending: [C.textMuted, "rgba(148,163,184,0.12)"],
    error: [C.fake, C.fakeDim],
  };
  const [color, bg] = map[status] || [C.textMuted, "rgba(148,163,184,0.12)"];
  return <span style={s.badge(color, bg)}><span style={{ width: 6, height: 6, borderRadius: "50%", background: color, display: "inline-block" }} />{status}</span>;
}

function ProgressRow({ label, value, max = 100, color }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ ...s.flexBetween, marginBottom: 6 }}>
        <span style={{ fontSize: 14, color: C.textMuted }}>{label}</span>
        <span style={{ fontSize: 14, fontWeight: 600, color }}>{value}%</span>
      </div>
      <div style={s.progressBar(value, color)}>
        <div style={s.progressFill(value, color)} />
      </div>
    </div>
  );
}

function TrustScoreRing({ score = 72 }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 70 ? C.genuine : score >= 40 ? C.suspicious : C.fake;
  return (
    <div style={{ textAlign: "center" }}>
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
        <circle cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          transform="rotate(-90 70 70)" style={{ transition: "stroke-dashoffset 1.5s ease" }} />
        <text x="70" y="64" textAnchor="middle" fill={C.text} fontSize="26" fontWeight="700" fontFamily="Inter">{score}</text>
        <text x="70" y="82" textAnchor="middle" fill={C.textMuted} fontSize="11" fontFamily="Inter">TRUST SCORE</text>
      </svg>
    </div>
  );
}

function Chip({ text, color }) {
  return <span style={{ padding: "3px 10px", borderRadius: 4, fontSize: 12, fontWeight: 600, background: `${color}22`, color, margin: "2px" }}>{text}</span>;
}

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
const NAV = [
  { section: "Main" },
  { id: "landing", icon: "🏠", label: "Home" },
  { id: "analyze", icon: "🔍", label: "Analyze Review" },
  { id: "batch", icon: "📦", label: "Batch Analysis" },
  { section: "My Account" },
  { id: "dashboard", icon: "📊", label: "Dashboard" },
  { id: "history", icon: "🕓", label: "Review History" },
  { id: "reports", icon: "📄", label: "Reports" },
  { section: "AI & ML" },
  { id: "nlp", icon: "🧠", label: "NLP Analytics" },
  { id: "llm", icon: "💡", label: "LLM Explainability" },
  { id: "model", icon: "🤖", label: "Model Monitoring" },
  { section: "Admin" },
  { id: "admin", icon: "🛡️", label: "Admin Dashboard" },
  { id: "datasets", icon: "🗄️", label: "Dataset Management" },
  { id: "cloud", icon: "☁️", label: "Cloud Monitoring" },
  { id: "dataeng", icon: "⚙️", label: "Data Engineering" },
  { section: "Account" },
  { id: "settings", icon: "⚙️", label: "Settings" },
];

function Sidebar({ page, setPage }) {
  return (
    <div style={s.sidebar}>
      <div style={s.sidebarLogo}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: `linear-gradient(135deg, ${C.primary}, ${C.teal})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🛡️</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: C.text, letterSpacing: "-0.02em" }}>ReviewShield</div>
            <div style={{ fontSize: 10, color: C.textMuted }}>AI Fake Detection</div>
          </div>
        </div>
      </div>
      <div style={s.sidebarNav}>
        {NAV.map((item, i) =>
          item.section ? (
            <div key={i} style={s.navSection}>{item.section}</div>
          ) : (
            <div key={item.id} style={s.navItem(page === item.id)} onClick={() => setPage(item.id)}>
              <span style={{ fontSize: 15 }}>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          )
        )}
      </div>
      <div style={{ padding: "16px 16px 20px", borderTop: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg, ${C.primary}, ${C.teal})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>RS</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Rahul Sharma</div>
            <div style={{ fontSize: 11, color: C.textMuted }}>Pro User</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: LANDING ────────────────────────────────────────────────────────────
function LandingPage({ setPage }) {
  const features = [
    { icon: "🧠", title: "NLP-Powered Detection", desc: "Advanced natural language processing identifies manipulation patterns, unusual linguistic markers, and review anomalies." },
    { icon: "🤖", title: "LLM Explainability", desc: "Large language models explain exactly why a review is classified as fake — no black-box decisions." },
    { icon: "📊", title: "Analytics Dashboard", desc: "Rich visualizations across sentiment trends, source credibility, and detection accuracy over time." },
    { icon: "☁️", title: "Cloud-Native Architecture", desc: "Deployed on scalable cloud infrastructure with real-time API responses under 200ms." },
    { icon: "🔒", title: "Privacy-First Design", desc: "Reviews are analyzed anonymously. No personal data stored without explicit consent." },
    { icon: "📦", title: "Batch Processing", desc: "Upload CSV/Excel files with thousands of reviews and get classified results exported in minutes." },
  ];
  const sdgs = [
    { num: "SDG 9", title: "Industry & Innovation", color: C.primary, icon: "🏗️", desc: "AI-powered infrastructure for digital trust" },
    { num: "SDG 12", title: "Responsible Consumption", color: C.teal, icon: "♻️", desc: "Empowering informed consumer decisions" },
    { num: "SDG 16", title: "Peace & Strong Institutions", color: C.genuine, icon: "⚖️", desc: "Combating digital misinformation at scale" },
  ];
  const stats = [
    { label: "Reviews Analyzed", value: "2.4M+" },
    { label: "Detection Accuracy", value: "94.2%" },
    { label: "Fake Reviews Caught", value: "187K+" },
    { label: "Avg Response Time", value: "<200ms" },
  ];
  const faqs = [
    { q: "How does ReviewShield detect fake reviews?", a: "We use a multi-layer pipeline: rule-based heuristics, ML classifiers (XGBoost, BERT), and LLM reasoning to assign a trust score with a detailed explanation." },
    { q: "What review sources are supported?", a: "Amazon, Flipkart, Meesho, Google Play, App Store, custom CSV uploads, and direct text paste." },
    { q: "Is my review data private?", a: "Yes. Reviews are processed ephemerally unless you explicitly save them to your account history." },
    { q: "How accurate is the detection?", a: "Our ensemble model achieves 94.2% accuracy with 91.8% precision and 89.5% recall on benchmark datasets." },
  ];
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div>
      {/* Hero */}
      <div style={{ textAlign: "center", padding: "60px 0 48px", maxWidth: 720, margin: "0 auto" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 20, background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.3)", fontSize: 13, color: C.primaryLight, marginBottom: 24 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.genuine, display: "inline-block" }} />
          AI-Powered · Real-time · Explainable
        </div>
        <h1 style={{ fontSize: 52, fontWeight: 800, color: C.text, letterSpacing: "-0.03em", lineHeight: 1.1, marginBottom: 20 }}>
          Detect Fake Reviews<br />
          <span style={{ background: `linear-gradient(90deg, ${C.primary}, ${C.teal})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>with AI Confidence</span>
        </h1>
        <p style={{ fontSize: 18, color: C.textMuted, lineHeight: 1.7, marginBottom: 36 }}>
          ReviewShield uses NLP, Machine Learning, and Large Language Models to classify reviews as Genuine, Suspicious, or Fake — with full explainability.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button style={{ ...s.btn(`linear-gradient(135deg, ${C.primary}, ${C.teal})`), fontSize: 15, padding: "13px 28px", borderRadius: 10 }} onClick={() => setPage("analyze")}>
            Analyze a Review →
          </button>
          <button style={{ ...s.btn("transparent"), border: `1px solid ${C.border}`, color: C.textMuted, fontSize: 15, padding: "13px 28px", borderRadius: 10 }} onClick={() => setPage("dashboard")}>
            View Dashboard
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 48, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 16, padding: "24px 32px" }}>
        {stats.map((s) => (
          <div key={s.label} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: C.primaryLight, letterSpacing: "-0.02em" }}>{s.value}</div>
            <div style={{ fontSize: 13, color: C.textMuted, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* SDG Impact */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <h2 style={{ ...s.h2, fontSize: 24 }}>Aligned with UN Sustainable Development Goals</h2>
          <p style={{ color: C.textMuted, marginTop: 8 }}>ReviewShield's mission is tied to three core UN SDGs</p>
        </div>
        <div style={s.grid3}>
          {sdgs.map((sdg) => (
            <div key={sdg.num} style={{ ...s.card, borderTop: `3px solid ${sdg.color}`, textAlign: "center" }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{sdg.icon}</div>
              <div style={{ fontSize: 12, color: sdg.color, fontWeight: 700, letterSpacing: "0.05em", marginBottom: 6 }}>{sdg.num}</div>
              <h3 style={{ ...s.h3, marginBottom: 8 }}>{sdg.title}</h3>
              <p style={{ ...s.muted, fontSize: 13 }}>{sdg.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <h2 style={{ ...s.h2, fontSize: 24 }}>Everything You Need to Fight Review Fraud</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
          {features.map((f) => (
            <div key={f.title} style={{ ...s.glassCard }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
              <h3 style={{ ...s.h3, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ ...s.muted, fontSize: 13, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <h2 style={{ ...s.h2, fontSize: 24 }}>How It Works</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
          {[
            { step: "01", title: "Paste Review", desc: "Enter review text or upload a CSV file", icon: "📝" },
            { step: "02", title: "NLP Analysis", desc: "Text is preprocessed, tokenized, and vectorized", icon: "🔬" },
            { step: "03", title: "ML Inference", desc: "Ensemble model classifies the review", icon: "🤖" },
            { step: "04", title: "Results + Explanation", desc: "Get trust score, sentiment, and reasoning", icon: "📊" },
          ].map((step, i) => (
            <div key={step.step} style={{ ...s.card, textAlign: "center", position: "relative" }}>
              <div style={{ fontSize: 11, color: C.textDim, fontWeight: 700, letterSpacing: "0.1em", marginBottom: 12 }}>{step.step}</div>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{step.icon}</div>
              <h3 style={{ ...s.h3, marginBottom: 6 }}>{step.title}</h3>
              <p style={{ ...s.muted, fontSize: 12 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div style={{ marginBottom: 48, maxWidth: 720, margin: "0 auto 48px" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <h2 style={{ ...s.h2, fontSize: 24 }}>Frequently Asked Questions</h2>
        </div>
        {faqs.map((faq, i) => (
          <div key={i} style={{ ...s.card, marginBottom: 8, cursor: "pointer" }} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
            <div style={{ ...s.flexBetween }}>
              <span style={{ fontWeight: 600, fontSize: 15 }}>{faq.q}</span>
              <span style={{ color: C.textMuted, fontSize: 18 }}>{openFaq === i ? "−" : "+"}</span>
            </div>
            {openFaq === i && <p style={{ ...s.muted, marginTop: 12, lineHeight: 1.7 }}>{faq.a}</p>}
          </div>
        ))}
      </div>

      {/* CTA */}
      <div style={{ ...s.glassCard, textAlign: "center", background: "rgba(99,102,241,0.06)", borderColor: "rgba(99,102,241,0.2)", maxWidth: 600, margin: "0 auto" }}>
        <h2 style={{ ...s.h2, fontSize: 22, marginBottom: 12 }}>Ready to fight review fraud?</h2>
        <p style={{ color: C.textMuted, marginBottom: 24 }}>Analyze your first review for free — no account required.</p>
        <button style={{ ...s.btn(`linear-gradient(135deg, ${C.primary}, ${C.teal})`), fontSize: 15, padding: "13px 32px", borderRadius: 10 }} onClick={() => setPage("analyze")}>
          Start Analyzing →
        </button>
      </div>
    </div>
  );
}

// ─── PAGE: ANALYZE ────────────────────────────────────────────────────────────
function AnalyzePage() {
  const [text, setText] = useState("");
  const [source, setSource] = useState("Amazon");
  const [analyzed, setAnalyzed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const suspiciousWords = ["amazing", "best ever", "absolutely perfect", "changed my life", "100%"];

  function analyze() {
    if (!text.trim()) return;
    setLoading(true);
    setTimeout(() => {
      const lower = text.toLowerCase();
      const hasSpam = suspiciousWords.some(w => lower.includes(w));
      const score = hasSpam ? Math.floor(Math.random() * 30 + 55) : Math.floor(Math.random() * 35 + 10);
      const classification = score > 70 ? "fake" : score > 40 ? "suspicious" : "genuine";
      const trust = 100 - score;
      setResult({
        classification,
        confidence: score,
        trust,
        sentiment: "Mixed",
        sentimentScore: 0.34,
        keywords: hasSpam ? ["amazing", "perfect", "best", "life-changing"] : ["quality", "delivery", "packaging"],
        reasons: hasSpam
          ? ["Superlative language detected (top 1% intensity)", "Unusual exclamation density", "No specific product details mentioned", "Review pattern matches known bot templates"]
          : ["Specific product details mentioned", "Balanced tone with pros and cons", "Temporal markers present", "No unusual linguistic patterns"],
      });
      setLoading(false);
      setAnalyzed(true);
    }, 1800);
  }

  const classColors = { genuine: C.genuine, suspicious: C.suspicious, fake: C.fake };

  return (
    <div>
      <SectionHeader title="Analyze a Review" sub="Paste any product review and get an instant AI-powered authenticity score." />
      <div style={s.grid2}>
        {/* Input Panel */}
        <div>
          <div style={s.card}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ ...s.label, display: "block", marginBottom: 8 }}>Review Text</label>
              <textarea
                style={{ ...s.textarea, minHeight: 160 }}
                placeholder="Paste the review text you want to analyze here..."
                value={text}
                onChange={e => setText(e.target.value)}
              />
              <div style={{ textAlign: "right", fontSize: 12, color: C.textDim, marginTop: 4 }}>{text.length} / 5000 characters</div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ ...s.label, display: "block", marginBottom: 8 }}>Review Source</label>
              <select style={{ ...s.select, width: "100%" }} value={source} onChange={e => setSource(e.target.value)}>
                {["Amazon", "Flipkart", "Meesho", "Google Play", "App Store", "Other"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <button
              style={{ ...s.btn(`linear-gradient(135deg, ${C.primary}, ${C.teal})`), width: "100%", padding: "13px", fontSize: 15, opacity: (!text.trim() || loading) ? 0.5 : 1 }}
              onClick={analyze} disabled={!text.trim() || loading}
            >
              {loading ? "🔄 Analyzing..." : "🔍 Analyze Review"}
            </button>
          </div>

          {/* Word Highlights */}
          {analyzed && result && (
            <div style={{ ...s.card, marginTop: 20 }}>
              <h3 style={{ ...s.h3, marginBottom: 12 }}>Flagged Keywords</h3>
              <div style={{ lineHeight: 1.9, fontSize: 14 }}>
                {text.split(" ").map((word, i) => {
                  const isFlag = result.keywords.some(k => word.toLowerCase().includes(k));
                  return (
                    <span key={i} style={{ padding: "1px 3px", borderRadius: 3, background: isFlag ? C.fakeDim : "transparent", color: isFlag ? C.fake : C.text, marginRight: 4 }}>
                      {word}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div>
          {!analyzed ? (
            <div style={{ ...s.glassCard, textAlign: "center", padding: "60px 24px" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🛡️</div>
              <h3 style={{ ...s.h3, fontSize: 16, marginBottom: 8 }}>Awaiting Analysis</h3>
              <p style={{ color: C.textMuted, fontSize: 14 }}>Enter a review on the left and click Analyze to get your trust score and AI explanation.</p>
            </div>
          ) : result && (
            <div>
              {/* Classification Card */}
              <div style={{ ...s.card, marginBottom: 16, borderTop: `3px solid ${classColors[result.classification]}` }}>
                <div style={s.flexBetween}>
                  <div>
                    <div style={s.label}>Classification</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: classColors[result.classification], textTransform: "capitalize", marginTop: 4 }}>
                      {result.classification === "fake" ? "🚫" : result.classification === "suspicious" ? "⚠️" : "✅"} {result.classification}
                    </div>
                  </div>
                  <TrustScoreRing score={result.trust} />
                </div>
              </div>

              {/* Scores */}
              <div style={{ ...s.card, marginBottom: 16 }}>
                <h3 style={{ ...s.h3, marginBottom: 16 }}>Score Breakdown</h3>
                <ProgressRow label="Fake Probability" value={result.confidence} color={C.fake} />
                <ProgressRow label="Trust Score" value={result.trust} color={C.genuine} />
                <ProgressRow label="Sentiment Confidence" value={68} color={C.teal} />
              </div>

              {/* AI Explanation */}
              <div style={{ ...s.card, marginBottom: 16 }}>
                <h3 style={{ ...s.h3, marginBottom: 12 }}>AI Explanation</h3>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {result.reasons.map((r, i) => (
                    <li key={i} style={{ fontSize: 14, color: C.textMuted, marginBottom: 8, lineHeight: 1.5 }}>{r}</li>
                  ))}
                </ul>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 10 }}>
                <button style={{ ...s.btn(C.primary), flex: 1 }}>⬇️ Download Report</button>
                <button style={{ ...s.btn("transparent"), border: `1px solid ${C.border}`, color: C.textMuted, flex: 1 }}>💾 Save to History</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: BATCH ──────────────────────────────────────────────────────────────
function BatchPage() {
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const results = [
    { id: 1, text: "Amazing product, love it!!!", genuine: 8, suspicious: 45, fake: 78, verdict: "fake" },
    { id: 2, text: "Arrived broken, poor packaging", genuine: 81, suspicious: 15, fake: 9, verdict: "genuine" },
    { id: 3, text: "Absolutely life-changing purchase", genuine: 22, suspicious: 55, fake: 67, verdict: "suspicious" },
    { id: 4, text: "Good quality, fast delivery", genuine: 91, suspicious: 12, fake: 4, verdict: "genuine" },
    { id: 5, text: "10/10 best thing I ever bought", genuine: 14, suspicious: 38, fake: 83, verdict: "fake" },
  ];

  function startBatch() {
    setRunning(true); setProgress(0); setDone(false);
    const t = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(t); setRunning(false); setDone(true); return 100; }
        return p + 5;
      });
    }, 100);
  }

  return (
    <div>
      <SectionHeader title="Batch Analysis" sub="Upload a CSV or Excel file to analyze multiple reviews at once." />
      <div style={s.grid2}>
        <div>
          <div style={s.card}>
            <h3 style={{ ...s.h3, marginBottom: 16 }}>Upload File</h3>
            <div style={{ border: `2px dashed ${C.border}`, borderRadius: 10, padding: "40px", textAlign: "center", marginBottom: 16, cursor: "pointer", transition: "border-color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = C.primary}
              onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>📁</div>
              <p style={{ color: C.textMuted, fontSize: 14 }}>Drag & drop your CSV or Excel file here</p>
              <p style={{ color: C.textDim, fontSize: 12, marginTop: 4 }}>Supports .csv, .xlsx, .xls — max 50MB, up to 10,000 reviews</p>
              <button style={{ ...s.btn(C.primary), marginTop: 16 }}>Browse Files</button>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ ...s.label, display: "block", marginBottom: 8 }}>Review Column Name</label>
              <input style={s.input} defaultValue="review_text" />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ ...s.label, display: "block", marginBottom: 8 }}>Source Column (optional)</label>
              <input style={s.input} placeholder="e.g. source, platform" />
            </div>
            <button style={{ ...s.btn(`linear-gradient(135deg, ${C.primary}, ${C.teal})`), width: "100%", padding: "13px", opacity: running ? 0.5 : 1 }}
              onClick={startBatch} disabled={running}>
              {running ? "Processing..." : "🚀 Start Batch Analysis"}
            </button>
          </div>
        </div>
        <div>
          <div style={s.card}>
            <div style={s.flexBetween}>
              <h3 style={s.h3}>Processing Status</h3>
              {done && <Badge status="success" />}
            </div>
            <div style={{ marginTop: 20 }}>
              <div style={s.flexBetween}>
                <span style={{ fontSize: 13, color: C.textMuted }}>Progress</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{progress}%</span>
              </div>
              <div style={{ ...s.progressBar(progress, C.primary), height: 8, marginTop: 8, marginBottom: 16 }}>
                <div style={s.progressFill(progress, C.primary)} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[["Total Reviews", "5"], ["Processed", done ? "5" : Math.floor(progress / 20).toString()], ["Fake Detected", done ? "2" : "—"], ["Avg Time/Review", "0.3s"]].map(([k, v]) => (
                  <div key={k} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: 12 }}>
                    <div style={{ fontSize: 11, color: C.textDim }}>{k}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {done && (
        <div style={{ ...s.card, marginTop: 24 }}>
          <div style={{ ...s.flexBetween, marginBottom: 16 }}>
            <h3 style={s.h3}>Results</h3>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...s.btn(C.genuine), fontSize: 12, padding: "7px 14px" }}>⬇️ Export CSV</button>
              <button style={{ ...s.btn(C.primary), fontSize: 12, padding: "7px 14px" }}>⬇️ Export PDF</button>
            </div>
          </div>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>#</th>
                <th style={s.th}>Review Text</th>
                <th style={s.th}>Genuine %</th>
                <th style={s.th}>Suspicious %</th>
                <th style={s.th}>Fake %</th>
                <th style={s.th}>Verdict</th>
              </tr>
            </thead>
            <tbody>
              {results.map(r => (
                <tr key={r.id}>
                  <td style={s.td}>{r.id}</td>
                  <td style={{ ...s.td, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.text}</td>
                  <td style={s.td}><span style={{ color: C.genuine }}>{r.genuine}%</span></td>
                  <td style={s.td}><span style={{ color: C.suspicious }}>{r.suspicious}%</span></td>
                  <td style={s.td}><span style={{ color: C.fake }}>{r.fake}%</span></td>
                  <td style={s.td}><Badge status={r.verdict} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── PAGE: DASHBOARD ──────────────────────────────────────────────────────────
function DashboardPage() {
  return (
    <div>
      <SectionHeader title="My Dashboard" sub="Your personal review analysis overview." />
      <div style={{ ...s.grid4, marginBottom: 24 }}>
        <StatCard label="Total Analyzed" value="284" sub="+12 this week" accent={C.primary} icon="🔍" />
        <StatCard label="Genuine" value="187" sub="65.8% of total" accent={C.genuine} icon="✅" />
        <StatCard label="Suspicious" value="64" sub="22.5% of total" accent={C.suspicious} icon="⚠️" />
        <StatCard label="Fake" value="33" sub="11.6% of total" accent={C.fake} icon="🚫" />
      </div>

      <div style={s.grid2}>
        <div style={s.card}>
          <h3 style={{ ...s.h3, marginBottom: 20 }}>Monthly Detection Trends</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke={C.textDim} tick={{ fontSize: 12 }} />
              <YAxis stroke={C.textDim} tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 8 }} />
              <Bar dataKey="genuine" fill={C.genuine} radius={[3, 3, 0, 0]} />
              <Bar dataKey="suspicious" fill={C.suspicious} radius={[3, 3, 0, 0]} />
              <Bar dataKey="fake" fill={C.fake} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 16, marginTop: 12, justifyContent: "center" }}>
            {[["Genuine", C.genuine], ["Suspicious", C.suspicious], ["Fake", C.fake]].map(([l, c]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.textMuted }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
              </div>
            ))}
          </div>
        </div>

        <div style={s.card}>
          <h3 style={{ ...s.h3, marginBottom: 20 }}>Sentiment Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={sentimentData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}>
                {sentimentData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ ...s.card, marginTop: 24 }}>
        <h3 style={{ ...s.h3, marginBottom: 20 }}>Recent Analysis Activity</h3>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Review ID</th>
              <th style={s.th}>Preview</th>
              <th style={s.th}>Source</th>
              <th style={s.th}>Trust Score</th>
              <th style={s.th}>Verdict</th>
              <th style={s.th}>Date</th>
            </tr>
          </thead>
          <tbody>
            {flaggedReviews.map(r => (
              <tr key={r.id}>
                <td style={{ ...s.td, fontFamily: "monospace", color: C.primaryLight }}>{r.id}</td>
                <td style={{ ...s.td, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.text}</td>
                <td style={s.td}>{r.source}</td>
                <td style={s.td}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 60, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)" }}>
                      <div style={{ height: "100%", borderRadius: 2, width: `${(1 - r.score) * 100}%`, background: r.status === "fake" ? C.fake : r.status === "suspicious" ? C.suspicious : C.genuine }} />
                    </div>
                    <span style={{ fontSize: 12 }}>{Math.round((1 - r.score) * 100)}%</span>
                  </div>
                </td>
                <td style={s.td}><Badge status={r.status} /></td>
                <td style={{ ...s.td, color: C.textMuted }}>{r.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── PAGE: HISTORY ────────────────────────────────────────────────────────────
function HistoryPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const filtered = flaggedReviews.filter(r => {
    const matchSearch = r.text.toLowerCase().includes(search.toLowerCase()) || r.source.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || r.status === filter;
    return matchSearch && matchFilter;
  });
  return (
    <div>
      <SectionHeader title="Review History" sub="All your previously analyzed reviews." action={
        <button style={{ ...s.btn(C.primary), fontSize: 13, padding: "8px 16px" }}>⬇️ Export All</button>
      } />
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <input style={{ ...s.input, maxWidth: 320 }} placeholder="Search reviews..." value={search} onChange={e => setSearch(e.target.value)} />
        {["all", "genuine", "suspicious", "fake"].map(f => (
          <button key={f} style={{ ...s.btn(filter === f ? C.primary : "transparent"), border: `1px solid ${filter === f ? C.primary : C.border}`, color: filter === f ? "#fff" : C.textMuted, padding: "10px 16px", textTransform: "capitalize" }}
            onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <div style={s.card}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>ID</th>
              <th style={s.th}>Review Text</th>
              <th style={s.th}>Source</th>
              <th style={s.th}>Confidence</th>
              <th style={s.th}>Status</th>
              <th style={s.th}>Date</th>
              <th style={s.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id}>
                <td style={{ ...s.td, fontFamily: "monospace", color: C.primaryLight }}>{r.id}</td>
                <td style={{ ...s.td, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.text}</td>
                <td style={s.td}>{r.source}</td>
                <td style={s.td}>{Math.round(r.score * 100)}%</td>
                <td style={s.td}><Badge status={r.status} /></td>
                <td style={{ ...s.td, color: C.textMuted }}>{r.date}</td>
                <td style={s.td}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button style={{ ...s.btn(C.primary), fontSize: 11, padding: "4px 10px" }}>View</button>
                    <button style={{ ...s.btn("transparent"), border: `1px solid ${C.border}`, color: C.textMuted, fontSize: 11, padding: "4px 10px" }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ ...s.flexBetween, marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
          <span style={{ fontSize: 13, color: C.textMuted }}>Showing {filtered.length} of {flaggedReviews.length} results</span>
          <div style={{ display: "flex", gap: 6 }}>
            {[1, 2, 3].map(n => (
              <button key={n} style={{ ...s.btn(n === 1 ? C.primary : "transparent"), border: `1px solid ${n === 1 ? C.primary : C.border}`, color: n === 1 ? "#fff" : C.textMuted, padding: "6px 12px", fontSize: 13 }}>{n}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: NLP ANALYTICS ──────────────────────────────────────────────────────
function NLPPage() {
  const topicData = [
    { topic: "Product Quality", count: 342, sentiment: 0.65 },
    { topic: "Delivery Speed", count: 218, sentiment: 0.78 },
    { topic: "Customer Support", count: 187, sentiment: 0.42 },
    { topic: "Pricing", count: 156, sentiment: 0.58 },
    { topic: "Packaging", count: 94, sentiment: 0.71 },
  ];
  return (
    <div>
      <SectionHeader title="NLP Analytics" sub="Text analysis, keyword extraction, and topic modeling results." />
      <div style={s.grid2}>
        <div style={s.card}>
          <h3 style={{ ...s.h3, marginBottom: 16 }}>Word Frequency Cloud</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "12px 0" }}>
            {nlpKeywords.map(k => (
              <span key={k.word} style={{
                padding: "5px 12px", borderRadius: 20, fontSize: 10 + Math.floor(k.freq / 25),
                fontWeight: 600, cursor: "default",
                background: k.sentiment === "positive" ? C.genuineDim : C.fakeDim,
                color: k.sentiment === "positive" ? C.genuine : C.fake,
                border: `1px solid ${k.sentiment === "positive" ? C.genuine : C.fake}33`
              }}>
                {k.word}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.textMuted }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: C.genuine, display: "inline-block" }} />Positive
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.textMuted }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: C.fake, display: "inline-block" }} />Negative
            </div>
          </div>
        </div>
        <div style={s.card}>
          <h3 style={{ ...s.h3, marginBottom: 16 }}>Keyword Frequency</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={nlpKeywords} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" stroke={C.textDim} tick={{ fontSize: 11 }} />
              <YAxis dataKey="word" type="category" width={80} stroke={C.textDim} tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 8 }} />
              <Bar dataKey="freq" fill={C.primary} radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ ...s.card, marginTop: 20 }}>
        <h3 style={{ ...s.h3, marginBottom: 16 }}>Topic Modeling Results</h3>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Topic</th>
              <th style={s.th}>Review Count</th>
              <th style={s.th}>Avg Sentiment</th>
              <th style={s.th}>Sentiment Bar</th>
            </tr>
          </thead>
          <tbody>
            {topicData.map(t => (
              <tr key={t.topic}>
                <td style={{ ...s.td, fontWeight: 600 }}>{t.topic}</td>
                <td style={s.td}>{t.count}</td>
                <td style={s.td}>{(t.sentiment * 100).toFixed(0)}%</td>
                <td style={{ ...s.td, width: 180 }}>
                  <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)" }}>
                    <div style={{ height: "100%", borderRadius: 3, width: `${t.sentiment * 100}%`, background: t.sentiment > 0.6 ? C.genuine : t.sentiment > 0.4 ? C.suspicious : C.fake }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ ...s.card, marginTop: 20 }}>
        <h3 style={{ ...s.h3, marginBottom: 16 }}>Text Preprocessing Pipeline</h3>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0 }}>
          {["Raw Text", "Lowercase", "Stopwords", "Stemming", "Vectorize", "Classify"].map((step, i, arr) => (
            <div key={step} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ background: `rgba(99,102,241,${0.1 + i * 0.12})`, border: `1px solid rgba(99,102,241,${0.3 + i * 0.1})`, borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 600, color: C.primaryLight }}>
                {step}
              </div>
              {i < arr.length - 1 && <div style={{ color: C.textDim, margin: "0 4px", fontSize: 18 }}>→</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: LLM EXPLAINABILITY ─────────────────────────────────────────────────
function LLMPage() {
  const factors = [
    { factor: "Linguistic Manipulation", score: 87, desc: "Uses superlative language ('best ever', 'life-changing') that statistically correlates with fabricated reviews" },
    { factor: "Specificity Deficit", score: 73, desc: "No product-specific details — does not mention model number, use case, or comparison with alternatives" },
    { factor: "Temporal Anomaly", score: 61, desc: "Review posted 3 minutes after purchase — insufficient time for genuine product experience" },
    { factor: "Bot Pattern Match", score: 91, desc: "Matches 12 known review bot templates in our database with 91% structural similarity" },
    { factor: "Reviewer Profile", score: 68, desc: "This reviewer has posted 47 5-star reviews in 72 hours across multiple sellers" },
  ];

  return (
    <div>
      <SectionHeader title="LLM Explainability" sub="Understand exactly why the model classified this review." />
      <div style={{ ...s.card, marginBottom: 20, borderTop: `3px solid ${C.fake}` }}>
        <div style={{ ...s.flexBetween, marginBottom: 16 }}>
          <div>
            <div style={s.label}>Review Under Analysis</div>
            <p style={{ color: C.text, fontSize: 15, marginTop: 6, fontStyle: "italic" }}>"Best product I've ever purchased!! Changed my life completely, absolutely amazing quality!!"</p>
          </div>
          <Badge status="fake" />
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          <div style={{ textAlign: "center" }}>
            <TrustScoreRing score={18} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ ...s.h3, marginBottom: 16 }}>LLM Reasoning Summary</h3>
            <p style={{ color: C.textMuted, fontSize: 14, lineHeight: 1.8 }}>
              This review exhibits multiple hallmarks of coordinated fake review campaigns. The language is maximally positive with no nuance, no product-specific observations, and follows a template structure used by automated review bots. The timing, reviewer history, and linguistic fingerprint all converge to a high-confidence fake classification.
            </p>
          </div>
        </div>
      </div>

      <div style={s.card}>
        <h3 style={{ ...s.h3, marginBottom: 20 }}>Trust Factor Breakdown</h3>
        {factors.map(f => (
          <div key={f.factor} style={{ marginBottom: 20, paddingBottom: 20, borderBottom: `1px solid ${C.border}` }}>
            <div style={{ ...s.flexBetween, marginBottom: 8 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{f.factor}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: f.score > 70 ? C.fake : f.score > 40 ? C.suspicious : C.genuine }}>{f.score}% risk</span>
            </div>
            <div style={{ ...s.progressBar(f.score), marginBottom: 8 }}>
              <div style={s.progressFill(f.score, f.score > 70 ? C.fake : f.score > 40 ? C.suspicious : C.genuine)} />
            </div>
            <p style={{ ...s.muted, fontSize: 13, lineHeight: 1.6 }}>{f.desc}</p>
          </div>
        ))}
      </div>

      <div style={{ ...s.card, marginTop: 20 }}>
        <h3 style={{ ...s.h3, marginBottom: 16 }}>Confidence Score Breakdown</h3>
        <ResponsiveContainer width="100%" height={200}>
          <RadarChart data={[
            { feature: "Language", value: 87 },
            { feature: "Timing", value: 61 },
            { feature: "Specificity", value: 73 },
            { feature: "Bot Pattern", value: 91 },
            { feature: "Reviewer", value: 68 },
          ]}>
            <PolarGrid stroke="rgba(255,255,255,0.1)" />
            <PolarAngleAxis dataKey="feature" tick={{ fill: C.textMuted, fontSize: 12 }} />
            <Radar dataKey="value" stroke={C.fake} fill={C.fake} fillOpacity={0.2} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── PAGE: MODEL MONITORING ────────────────────────────────────────────────────
function ModelPage() {
  const driftData = [
    { day: "Mon", accuracy: 94.1, drift: 0.2 },
    { day: "Tue", accuracy: 93.8, drift: 0.3 },
    { day: "Wed", accuracy: 94.5, drift: 0.1 },
    { day: "Thu", accuracy: 94.2, drift: 0.2 },
    { day: "Fri", accuracy: 93.6, drift: 0.5 },
    { day: "Sat", accuracy: 94.4, drift: 0.2 },
    { day: "Sun", accuracy: 94.2, drift: 0.3 },
  ];
  return (
    <div>
      <SectionHeader title="AI Model Monitoring" sub="Track model performance, drift, and training history." />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 16, marginBottom: 24 }}>
        {modelData.map(m => (
          <div key={m.metric} style={s.statCard(C.primary)}>
            <div style={s.label}>{m.metric}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: C.primaryLight, marginTop: 8 }}>{m.value}%</div>
          </div>
        ))}
      </div>

      <div style={s.grid2}>
        <div style={s.card}>
          <h3 style={{ ...s.h3, marginBottom: 20 }}>Accuracy Over Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={driftData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke={C.textDim} tick={{ fontSize: 12 }} />
              <YAxis domain={[92, 96]} stroke={C.textDim} tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 8 }} />
              <Area type="monotone" dataKey="accuracy" stroke={C.genuine} fill={C.genuineDim} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={s.card}>
          <h3 style={{ ...s.h3, marginBottom: 20 }}>Model Drift Detection</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={driftData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke={C.textDim} tick={{ fontSize: 12 }} />
              <YAxis stroke={C.textDim} tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 8 }} />
              <Bar dataKey="drift" fill={C.suspicious} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ ...s.card, marginTop: 20 }}>
        <h3 style={{ ...s.h3, marginBottom: 16 }}>Training History</h3>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Version</th>
              <th style={s.th}>Algorithm</th>
              <th style={s.th}>Training Date</th>
              <th style={s.th}>Dataset Size</th>
              <th style={s.th}>Accuracy</th>
              <th style={s.th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {[
              { ver: "v3.2.1", algo: "BERT + XGBoost Ensemble", date: "2024-06-01", size: "84,500", acc: "94.2%", status: "active" },
              { ver: "v3.1.0", algo: "RoBERTa + Random Forest", date: "2024-05-01", size: "72,000", acc: "92.1%", status: "retired" },
              { ver: "v3.0.0", algo: "DistilBERT", date: "2024-04-01", size: "60,000", acc: "89.8%", status: "retired" },
            ].map(r => (
              <tr key={r.ver}>
                <td style={{ ...s.td, fontFamily: "monospace", color: C.primaryLight }}>{r.ver}</td>
                <td style={s.td}>{r.algo}</td>
                <td style={{ ...s.td, color: C.textMuted }}>{r.date}</td>
                <td style={s.td}>{r.size}</td>
                <td style={{ ...s.td, color: C.genuine, fontWeight: 700 }}>{r.acc}</td>
                <td style={s.td}><Badge status={r.status === "active" ? "success" : "pending"} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── PAGE: ADMIN DASHBOARD ────────────────────────────────────────────────────
function AdminPage() {
  const userGrowth = [
    { month: "Jan", users: 120 }, { month: "Feb", users: 185 }, { month: "Mar", users: 240 },
    { month: "Apr", users: 310 }, { month: "May", users: 420 }, { month: "Jun", users: 580 },
  ];
  return (
    <div>
      <SectionHeader title="Admin Dashboard" sub="System-wide monitoring and management." />
      <div style={{ ...s.grid4, marginBottom: 24 }}>
        <StatCard label="Total Users" value="1,284" sub="+48 today" accent={C.primary} icon="👥" />
        <StatCard label="Total Reviews" value="48,291" sub="All time" accent={C.teal} icon="📝" />
        <StatCard label="Detection Accuracy" value="94.2%" sub="7-day avg" accent={C.genuine} icon="🎯" />
        <StatCard label="System Load" value="34%" sub="2 of 6 nodes" accent={C.suspicious} icon="💻" />
      </div>
      <div style={s.grid2}>
        <div style={s.card}>
          <h3 style={{ ...s.h3, marginBottom: 20 }}>User Growth</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={userGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke={C.textDim} tick={{ fontSize: 12 }} />
              <YAxis stroke={C.textDim} tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 8 }} />
              <Area type="monotone" dataKey="users" stroke={C.primary} fill="rgba(99,102,241,0.12)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={s.card}>
          <h3 style={{ ...s.h3, marginBottom: 20 }}>Detection by Source</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={[
                { name: "Amazon", value: 42, color: C.primary },
                { name: "Flipkart", value: 28, color: C.teal },
                { name: "Meesho", value: 18, color: C.suspicious },
                { name: "Other", value: 12, color: C.textMuted },
              ]} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name} ${value}%`} labelLine={false}>
                {[C.primary, C.teal, C.suspicious, C.textMuted].map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip contentStyle={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ ...s.card, marginTop: 20 }}>
        <div style={{ ...s.flexBetween, marginBottom: 16 }}>
          <h3 style={s.h3}>Flagged Reviews Queue</h3>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ ...s.btn(C.fake), fontSize: 12, padding: "6px 12px" }}>Bulk Delete</button>
            <button style={{ ...s.btn(C.genuine), fontSize: 12, padding: "6px 12px" }}>Approve All</button>
          </div>
        </div>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>ID</th>
              <th style={s.th}>Review</th>
              <th style={s.th}>Source</th>
              <th style={s.th}>Fake Score</th>
              <th style={s.th}>Status</th>
              <th style={s.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {flaggedReviews.map(r => (
              <tr key={r.id}>
                <td style={{ ...s.td, fontFamily: "monospace", color: C.primaryLight }}>{r.id}</td>
                <td style={{ ...s.td, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.text}</td>
                <td style={s.td}>{r.source}</td>
                <td style={s.td}><span style={{ color: r.score > 0.7 ? C.fake : r.score > 0.4 ? C.suspicious : C.genuine, fontWeight: 700 }}>{Math.round(r.score * 100)}%</span></td>
                <td style={s.td}><Badge status={r.status} /></td>
                <td style={s.td}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button style={{ ...s.btn(C.genuine), fontSize: 11, padding: "4px 10px" }}>Approve</button>
                    <button style={{ ...s.btn(C.fake), fontSize: 11, padding: "4px 10px" }}>Remove</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── PAGE: DATASETS ───────────────────────────────────────────────────────────
function DatasetsPage() {
  const datasets = [
    { name: "amazon_reviews_2024.csv", size: "12.4 MB", records: "84,500", date: "2024-06-01", version: "v3.2", status: "active" },
    { name: "flipkart_labeled_q1.csv", size: "8.1 MB", records: "52,000", date: "2024-05-01", version: "v2.0", status: "active" },
    { name: "meesho_synthetic.csv", size: "3.2 MB", records: "18,000", date: "2024-04-01", version: "v1.5", status: "archived" },
  ];
  return (
    <div>
      <SectionHeader title="Dataset Management" sub="Upload, manage, and version training datasets." action={
        <button style={{ ...s.btn(`linear-gradient(135deg, ${C.primary}, ${C.teal})`), fontSize: 13, padding: "10px 18px" }}>⬆️ Upload Dataset</button>
      } />
      <div style={s.grid3}>
        <StatCard label="Total Datasets" value="3" sub="2 active" accent={C.primary} icon="🗄️" />
        <StatCard label="Total Records" value="154,500" sub="Across all datasets" accent={C.teal} icon="📊" />
        <StatCard label="Storage Used" value="23.7 MB" sub="of 500 MB quota" accent={C.genuine} icon="💾" />
      </div>
      <div style={{ ...s.card, marginTop: 24 }}>
        <h3 style={{ ...s.h3, marginBottom: 16 }}>Datasets</h3>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Name</th>
              <th style={s.th}>Size</th>
              <th style={s.th}>Records</th>
              <th style={s.th}>Uploaded</th>
              <th style={s.th}>Version</th>
              <th style={s.th}>Status</th>
              <th style={s.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {datasets.map(d => (
              <tr key={d.name}>
                <td style={{ ...s.td, fontWeight: 600 }}>📄 {d.name}</td>
                <td style={s.td}>{d.size}</td>
                <td style={s.td}>{d.records}</td>
                <td style={{ ...s.td, color: C.textMuted }}>{d.date}</td>
                <td style={{ ...s.td, fontFamily: "monospace", color: C.teal }}>{d.version}</td>
                <td style={s.td}><Badge status={d.status === "active" ? "success" : "pending"} /></td>
                <td style={s.td}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button style={{ ...s.btn(C.primary), fontSize: 11, padding: "4px 10px" }}>View</button>
                    <button style={{ ...s.btn("transparent"), border: `1px solid ${C.border}`, color: C.textMuted, fontSize: 11, padding: "4px 10px" }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── PAGE: CLOUD MONITORING ───────────────────────────────────────────────────
function CloudPage() {
  return (
    <div>
      <SectionHeader title="Cloud Monitoring" sub="API performance, resource usage, and infrastructure health." />
      <div style={{ ...s.grid4, marginBottom: 24 }}>
        <StatCard label="API Requests/hr" value="4,821" sub="↑ 12% vs yesterday" accent={C.primary} icon="🌐" />
        <StatCard label="Avg Response Time" value="148ms" sub="P95: 312ms" accent={C.teal} icon="⚡" />
        <StatCard label="Storage Used" value="42.1 GB" sub="of 200 GB" accent={C.genuine} icon="💾" />
        <StatCard label="DB Status" value="Online" sub="Uptime: 99.94%" accent={C.suspicious} icon="🗄️" />
      </div>

      <div style={s.grid2}>
        <div style={s.card}>
          <h3 style={{ ...s.h3, marginBottom: 20 }}>API Request Volume (24h)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={cloudMetrics}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" stroke={C.textDim} tick={{ fontSize: 12 }} />
              <YAxis stroke={C.textDim} tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 8 }} />
              <Area type="monotone" dataKey="requests" stroke={C.teal} fill={C.tealDim} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={s.card}>
          <h3 style={{ ...s.h3, marginBottom: 20 }}>Response Latency (ms)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={cloudMetrics}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" stroke={C.textDim} tick={{ fontSize: 12 }} />
              <YAxis stroke={C.textDim} tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 8 }} />
              <Line type="monotone" dataKey="latency" stroke={C.primary} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ ...s.card, marginTop: 20 }}>
        <h3 style={{ ...s.h3, marginBottom: 16 }}>Cloud Resource Status</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[
            { name: "API Gateway", provider: "AWS API Gateway", status: "Online", region: "ap-south-1", uptime: "99.94%" },
            { name: "ML Inference API", provider: "AWS Lambda", status: "Online", region: "ap-south-1", uptime: "99.87%" },
            { name: "Database", provider: "AWS RDS PostgreSQL", status: "Online", region: "ap-south-1", uptime: "99.99%" },
            { name: "Object Storage", provider: "AWS S3", status: "Online", region: "ap-south-1", uptime: "100%" },
          ].map(r => (
            <div key={r.name} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: 16, border: `1px solid ${C.border}` }}>
              <div style={s.flexBetween}>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{r.name}</span>
                <Badge status="success" />
              </div>
              <div style={{ color: C.textMuted, fontSize: 12, marginTop: 8 }}>{r.provider} · {r.region}</div>
              <div style={{ color: C.genuine, fontSize: 12, marginTop: 4 }}>Uptime: {r.uptime}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: DATA ENGINEERING ───────────────────────────────────────────────────
function DataEngPage() {
  return (
    <div>
      <SectionHeader title="Data Engineering Dashboard" sub="ETL pipeline status, data quality, and ingestion metrics." />
      <div style={s.grid4}>
        <StatCard label="Records Ingested" value="12,450" sub="Today" accent={C.primary} icon="📥" />
        <StatCard label="ETL Success Rate" value="99.1%" sub="Last 24h" accent={C.genuine} icon="✅" />
        <StatCard label="Missing Values" value="1.2%" sub="Below threshold" accent={C.suspicious} icon="⚠️" />
        <StatCard label="Dataset Growth" value="+8.3%" sub="Month-over-month" accent={C.teal} icon="📈" />
      </div>

      <div style={{ ...s.card, marginTop: 24 }}>
        <h3 style={{ ...s.h3, marginBottom: 16 }}>ETL Pipeline Status</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {etlSteps.map((step, i) => (
            <div key={step.name} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 16px", background: "rgba(255,255,255,0.02)", borderRadius: 8, border: `1px solid ${C.border}` }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: step.status === "success" ? C.genuineDim : step.status === "running" ? C.tealDim : "rgba(255,255,255,0.04)", border: `1px solid ${step.status === "success" ? C.genuine : step.status === "running" ? C.teal : C.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0 }}>
                {step.status === "success" ? "✓" : step.status === "running" ? "⟳" : "○"}
              </div>
              <div style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{step.name}</div>
              <div style={{ fontSize: 13, color: C.textMuted, width: 80, textAlign: "right" }}>{step.records} records</div>
              <div style={{ fontSize: 13, color: C.textMuted, width: 60, textAlign: "right" }}>{step.time}</div>
              <div style={{ width: 80 }}><Badge status={step.status} /></div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ ...s.card, marginTop: 20 }}>
        <h3 style={{ ...s.h3, marginBottom: 16 }}>Data Quality Metrics</h3>
        <ProgressRow label="Completeness" value={98} color={C.genuine} />
        <ProgressRow label="Accuracy" value={94} color={C.teal} />
        <ProgressRow label="Consistency" value={91} color={C.primary} />
        <ProgressRow label="Timeliness" value={87} color={C.suspicious} />
      </div>
    </div>
  );
}

// ─── PAGE: REPORTS ────────────────────────────────────────────────────────────
function ReportsPage() {
  const reports = [
    { name: "Monthly Detection Report — June 2024", type: "PDF", generated: "2024-06-10", size: "1.2 MB" },
    { name: "Batch Analysis Export — Batch #47", type: "CSV", generated: "2024-06-08", size: "234 KB" },
    { name: "Quarterly Analytics Summary Q1 2024", type: "PDF", generated: "2024-04-01", size: "3.4 MB" },
    { name: "Sentiment Trends Export — May 2024", type: "CSV", generated: "2024-05-31", size: "89 KB" },
  ];
  return (
    <div>
      <SectionHeader title="Reports" sub="Generate and download analytics reports and data exports." />
      <div style={s.grid2}>
        {[
          { icon: "📊", title: "Monthly Analytics Report", desc: "Full breakdown of detection results, sentiment trends, and accuracy metrics for the current month.", color: C.primary },
          { icon: "📦", title: "Batch Export", desc: "Export all batch analysis results in CSV or Excel format with confidence scores and explanations.", color: C.teal },
          { icon: "🗂️", title: "Review History Export", desc: "Export your complete review history with timestamps, classifications, and trust scores.", color: C.genuine },
          { icon: "📈", title: "Model Performance Report", desc: "Technical report on ML model accuracy, precision, recall, and F1 scores over time.", color: C.suspicious },
        ].map(r => (
          <div key={r.title} style={{ ...s.card, borderTop: `3px solid ${r.color}` }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{r.icon}</div>
            <h3 style={{ ...s.h3, marginBottom: 8 }}>{r.title}</h3>
            <p style={{ ...s.muted, fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>{r.desc}</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...s.btn(r.color), fontSize: 12, padding: "7px 14px" }}>⬇️ Generate PDF</button>
              <button style={{ ...s.btn("transparent"), border: `1px solid ${C.border}`, color: C.textMuted, fontSize: 12, padding: "7px 14px" }}>Export CSV</button>
            </div>
          </div>
        ))}
      </div>
      <div style={{ ...s.card, marginTop: 24 }}>
        <h3 style={{ ...s.h3, marginBottom: 16 }}>Recent Reports</h3>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Report Name</th>
              <th style={s.th}>Type</th>
              <th style={s.th}>Generated</th>
              <th style={s.th}>Size</th>
              <th style={s.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(r => (
              <tr key={r.name}>
                <td style={{ ...s.td, fontWeight: 600 }}>{r.name}</td>
                <td style={s.td}><span style={s.tag(r.type === "PDF" ? C.fake : C.genuine)}>{r.type}</span></td>
                <td style={{ ...s.td, color: C.textMuted }}>{r.generated}</td>
                <td style={s.td}>{r.size}</td>
                <td style={s.td}>
                  <button style={{ ...s.btn(C.primary), fontSize: 11, padding: "4px 10px" }}>⬇️ Download</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── PAGE: SETTINGS ───────────────────────────────────────────────────────────
function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const tabs = ["profile", "security", "notifications", "api"];
  return (
    <div>
      <SectionHeader title="Settings" sub="Manage your account preferences and configuration." />
      <div style={{ display: "flex", gap: 24 }}>
        <div style={{ ...s.card, width: 200, flexShrink: 0, alignSelf: "start", padding: 8 }}>
          {tabs.map(tab => (
            <div key={tab} style={{ ...s.navItem(activeTab === tab), textTransform: "capitalize" }} onClick={() => setActiveTab(tab)}>
              {tab === "profile" ? "👤" : tab === "security" ? "🔒" : tab === "notifications" ? "🔔" : "🔑"} {tab}
            </div>
          ))}
        </div>
        <div style={{ flex: 1 }}>
          {activeTab === "profile" && (
            <div style={s.card}>
              <h3 style={{ ...s.h3, marginBottom: 20 }}>Profile Settings</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {[["First Name", "Rahul"], ["Last Name", "Sharma"], ["Email", "rahul@example.com"], ["Organization", "BCA Final Year"]].map(([l, v]) => (
                  <div key={l}>
                    <label style={{ ...s.label, display: "block", marginBottom: 8 }}>{l}</label>
                    <input style={s.input} defaultValue={v} />
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16 }}>
                <label style={{ ...s.label, display: "block", marginBottom: 8 }}>Bio</label>
                <textarea style={{ ...s.textarea, minHeight: 80 }} defaultValue="BCA student building ReviewShield for final year project." />
              </div>
              <button style={{ ...s.btn(`linear-gradient(135deg, ${C.primary}, ${C.teal})`), marginTop: 20, padding: "11px 24px" }}>Save Changes</button>
            </div>
          )}
          {activeTab === "security" && (
            <div style={s.card}>
              <h3 style={{ ...s.h3, marginBottom: 20 }}>Security Settings</h3>
              {[["Current Password", "password"], ["New Password", "password"], ["Confirm New Password", "password"]].map(([l, t]) => (
                <div key={l} style={{ marginBottom: 16 }}>
                  <label style={{ ...s.label, display: "block", marginBottom: 8 }}>{l}</label>
                  <input style={s.input} type={t} placeholder="••••••••" />
                </div>
              ))}
              <button style={{ ...s.btn(C.primary), padding: "11px 24px" }}>Update Password</button>
            </div>
          )}
          {activeTab === "notifications" && (
            <div style={s.card}>
              <h3 style={{ ...s.h3, marginBottom: 20 }}>Notification Preferences</h3>
              {[
                { label: "Batch analysis complete", desc: "Notify when a batch job finishes" },
                { label: "New fake review detected", desc: "Alert when high-confidence fakes found" },
                { label: "Model accuracy drop", desc: "Alert if model accuracy drops below 90%" },
                { label: "Weekly summary email", desc: "Get a weekly digest of your analysis stats" },
              ].map((n, i) => (
                <div key={n.label} style={{ ...s.flexBetween, padding: "14px 0", borderBottom: `1px solid ${C.border}` }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{n.label}</div>
                    <div style={{ fontSize: 12, color: C.textMuted }}>{n.desc}</div>
                  </div>
                  <div style={{ width: 44, height: 24, borderRadius: 12, background: i % 2 === 0 ? C.primary : "rgba(255,255,255,0.1)", cursor: "pointer", position: "relative" }}>
                    <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: i % 2 === 0 ? 23 : 3, transition: "left 0.2s" }} />
                  </div>
                </div>
              ))}
            </div>
          )}
          {activeTab === "api" && (
            <div style={s.card}>
              <h3 style={{ ...s.h3, marginBottom: 20 }}>API Key Management</h3>
              <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: 16, border: `1px solid ${C.border}`, marginBottom: 16 }}>
                <div style={s.label}>Your API Key</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                  <code style={{ flex: 1, fontFamily: "monospace", fontSize: 13, color: C.teal, background: "rgba(6,182,212,0.08)", padding: "8px 12px", borderRadius: 6 }}>rs_live_••••••••••••••••••••••••••8f4a</code>
                  <button style={{ ...s.btn(C.primary), fontSize: 12, padding: "8px 14px" }}>Copy</button>
                  <button style={{ ...s.btn("transparent"), border: `1px solid ${C.border}`, color: C.fake, fontSize: 12, padding: "8px 14px" }}>Revoke</button>
                </div>
              </div>
              <button style={{ ...s.btn(`linear-gradient(135deg, ${C.primary}, ${C.teal})`), padding: "10px 20px" }}>+ Generate New Key</button>
              <div style={{ marginTop: 20 }}>
                <h3 style={{ ...s.h3, marginBottom: 12, fontSize: 14 }}>Usage Limits</h3>
                <ProgressRow label="API Calls This Month" value={62} color={C.teal} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: AUTH (Login) ───────────────────────────────────────────────────────
function AuthPage({ setPage }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: C.bg }}>
      <div style={{ width: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🛡️</div>
          <h1 style={{ ...s.h1, fontSize: 26 }}>Sign in to ReviewShield</h1>
          <p style={{ color: C.textMuted, marginTop: 6 }}>AI-powered fake review detection</p>
        </div>
        <div style={s.card}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ ...s.label, display: "block", marginBottom: 8 }}>Email Address</label>
            <input style={s.input} type="email" placeholder="you@example.com" />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ ...s.label, display: "block", marginBottom: 8 }}>Password</label>
            <input style={s.input} type="password" placeholder="••••••••" />
          </div>
          <button style={{ ...s.btn(`linear-gradient(135deg, ${C.primary}, ${C.teal})`), width: "100%", padding: "13px", fontSize: 15 }} onClick={() => setPage("dashboard")}>
            Sign In
          </button>
          <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: C.textMuted }}>
            Don't have an account? <span style={{ color: C.primaryLight, cursor: "pointer" }}>Register</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── TOPBAR ───────────────────────────────────────────────────────────────────
function Topbar({ page }) {
  const titles = {
    landing: "Home", analyze: "Analyze Review", batch: "Batch Analysis", dashboard: "Dashboard",
    history: "Review History", reports: "Reports", nlp: "NLP Analytics", llm: "LLM Explainability",
    model: "Model Monitoring", admin: "Admin Dashboard", datasets: "Dataset Management",
    cloud: "Cloud Monitoring", dataeng: "Data Engineering", settings: "Settings",
  };
  return (
    <div style={{ ...s.flexBetween, marginBottom: 32, paddingBottom: 24, borderBottom: `1px solid ${C.border}` }}>
      <h1 style={{ ...s.h1, fontSize: 22 }}>{titles[page]}</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, color: C.textMuted }}>🔍</span>
          <input style={{ background: "transparent", border: "none", outline: "none", color: C.text, fontSize: 13, width: 180 }} placeholder="Search..." />
        </div>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: `linear-gradient(135deg, ${C.primary}, ${C.teal})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>RS</div>
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("landing");

  const pages = {
    landing: <LandingPage setPage={setPage} />,
    analyze: <AnalyzePage />,
    batch: <BatchPage />,
    dashboard: <DashboardPage />,
    history: <HistoryPage />,
    reports: <ReportsPage />,
    nlp: <NLPPage />,
    llm: <LLMPage />,
    model: <ModelPage />,
    admin: <AdminPage />,
    datasets: <DatasetsPage />,
    cloud: <CloudPage />,
    dataeng: <DataEngPage />,
    settings: <SettingsPage />,
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <div style={s.page}>
        <Sidebar page={page} setPage={setPage} />
        <main style={s.main}>
          <Topbar page={page} />
          {pages[page] || <LandingPage setPage={setPage} />}
        </main>
      </div>
    </>
  );
}