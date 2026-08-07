import React, { useState, useEffect, useRef } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Cpu,
  BookOpen,
  PenTool,
  CheckCircle,
  AlertTriangle,
  XCircle,
  History,
  Zap,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Brain,
  MessageSquareWarning,
  Copy,
  Trash2,
  Clock,
  BarChart3,
  ShieldAlert,
  TrendingUp,
  Eye,
  Package,
  Tag,
  Star,
} from 'lucide-react';
import { MockDataService } from '../services/MockDataService';
import { ApiService } from '../services/api';

// ─── Sample reviews for quick-fill ────────────────────────────────────────────
const SAMPLE_REVIEWS = [
  {
    label: 'AI-Sounding',
    emoji: '🤖',
    color: 'danger',
    text: 'This product is absolutely incredible and truly outstanding in every single aspect. The superior craftsmanship and unparalleled quality make it the best purchase I have ever made. I highly recommend this amazing product to everyone. Exceptional value and perfect delivery. Five stars unconditionally!',
  },
  {
    label: 'Human-Written',
    emoji: '👤',
    color: 'success',
    text: "I've been using this for about three weeks now. The build quality is decent but the charging cable feels a bit flimsy. Battery lasts me through a full work day which is great. Setup was straightforward, took maybe 10 minutes. Would have preferred a case included at this price point, but overall happy with it.",
  },
  {
    label: 'Mixed/Suspicious',
    emoji: '⚠️',
    color: 'warning',
    text: 'Great product! Loved the packaging and fast shipping. It works amazing and I am super happy. The quality is excellent and I would recommend to all my friends and family. Best brand ever. Very happy with this purchase!',
  },
  {
    label: 'Coordinated Fake',
    emoji: '🚨',
    color: 'danger',
    text: 'Best product ever best product ever. Super fast shipping. 100% legit no scam. Buy this now! Must buy must buy. Changed my life completely. Absolutely perfect. Amazing incredible superb masterpiece. Do not look elsewhere, this is the ultimate choice!',
  },
];

// ─── SVG Gauge Chart ───────────────────────────────────────────────────────────
function GaugeChart({ value = 0, color = '#EF4444', label = 'Score', size = 140 }) {
  const radius = 52;
  const cx = size / 2;
  const cy = size / 2 + 8;

  const polarToCartesian = (angle) => ({
    x: cx + radius * Math.cos(angle),
    y: cy - radius * Math.sin(angle),
  });

  const clampedValue = Math.min(100, Math.max(0, value));
  const sweepAngle = (clampedValue / 100) * Math.PI;
  const needleAngle = Math.PI - sweepAngle;

  const arcStart = polarToCartesian(Math.PI);
  const arcEnd = polarToCartesian(0);
  const valueEnd = polarToCartesian(needleAngle);

  const bgArc = `M ${arcStart.x} ${arcStart.y} A ${radius} ${radius} 0 0 1 ${arcEnd.x} ${arcEnd.y}`;
  const valueArc = `M ${arcStart.x} ${arcStart.y} A ${radius} ${radius} 0 0 1 ${valueEnd.x} ${valueEnd.y}`;

  return (
    <svg width={size} height={size * 0.68} viewBox={`0 0 ${size} ${size * 0.68}`}>
      <path d={bgArc} fill="none" stroke="#1f2937" strokeWidth="9" strokeLinecap="round" />
      {clampedValue > 0 && (
        <path d={valueArc} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 5px ${color}55)` }} />
      )}
      <text x={cx} y={cy - 12} textAnchor="middle" fill="white"
        fontSize="16" fontWeight="800" fontFamily="Inter,sans-serif">{clampedValue}%</text>
      <text x={cx} y={cy + 4} textAnchor="middle" fill="#9ca3af"
        fontSize="8" fontFamily="Inter,sans-serif" letterSpacing="0.06em">{label.toUpperCase()}</text>
    </svg>
  );
}

// ─── Animated Score Bar ────────────────────────────────────────────────────────
function ScoreBar({ value, colorHex, label }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-400">{label}</span>
        <span className="text-xs font-bold font-mono" style={{ color: colorHex }}>{value}%</span>
      </div>
      <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${Math.min(100, value)}%`,
            background: `linear-gradient(90deg, ${colorHex}88, ${colorHex})`,
            boxShadow: `0 0 8px ${colorHex}40` }} />
      </div>
    </div>
  );
}

// ─── Reason Badge ──────────────────────────────────────────────────────────────
function ReasonTag({ text, level = 'warning' }) {
  const styles = {
    danger: 'bg-red-500/10 border-red-500/25 text-red-400',
    warning: 'bg-amber-500/10 border-amber-500/25 text-amber-400',
    info: 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400',
  };
  const icons = {
    danger: <XCircle size={11} className="shrink-0" />,
    warning: <AlertTriangle size={11} className="shrink-0" />,
    info: <Eye size={11} className="shrink-0" />,
  };
  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-medium ${styles[level]}`}>
      {icons[level]}
      <span>{text}</span>
    </div>
  );
}

// ─── Verdict Badge ─────────────────────────────────────────────────────────────
function VerdictBadge({ verdict }) {
  if (!verdict) return null;
  const map = {
    'Likely AI Generated':   { bg: 'bg-red-500/15 border-red-500/30',     text: 'text-red-400',     icon: <XCircle size={15} />,       glow: '0 0 18px rgba(239,68,68,0.25)' },
    'Possibly AI Generated': { bg: 'bg-amber-500/15 border-amber-500/30', text: 'text-amber-400',   icon: <AlertTriangle size={15} />, glow: '0 0 18px rgba(245,158,11,0.2)' },
    'Human Written':         { bg: 'bg-emerald-500/15 border-emerald-500/30', text: 'text-emerald-400', icon: <CheckCircle size={15} />,   glow: '0 0 18px rgba(16,185,129,0.2)' },
  };
  const s = map[verdict] || map['Possibly AI Generated'];
  return (
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-sm ${s.bg} ${s.text}`}
      style={{ boxShadow: s.glow }}>
      {s.icon}
      <span>Verdict: {verdict}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── RULE-BASED AI DETECTION ENGINE ──────────────────────────────────────────
// Every rule fires independently. Each rule emits a score contribution (+pts)
// and a human-readable reason. All scores are deterministic — no Math.random().
// ═══════════════════════════════════════════════════════════════════════════════

// Generic AI phrases that inflate AI score
const AI_GENERIC_PHRASES = [
  'highly recommend', 'exceeded my expectations', 'exceeded expectations',
  'excellent value', 'value for money', 'premium quality', 'top-notch',
  'outstanding performance', 'superior quality', 'unparalleled quality',
  'best purchase', 'best product', 'must have', 'must buy',
  'five stars', '5 stars', 'absolutely perfect', 'truly exceptional',
  'second to none', 'top of the line', 'world class', 'world-class',
  'state of the art', 'state-of-the-art', 'cutting edge', 'cutting-edge',
  'game changer', 'game-changer', 'exceeded all expectations',
  'nothing short of amazing', 'beyond impressed',
];

// Excessive adjective/superlative pool
const SUPERLATIVES = [
  'incredible', 'amazing', 'fantastic', 'magnificent', 'phenomenal',
  'extraordinary', 'spectacular', 'outstanding', 'exceptional', 'superb',
  'terrific', 'flawless', 'impeccable', 'perfect', 'brilliant',
  'unbelievable', 'mind-blowing', 'breathtaking', 'astounding',
];

// Personal-experience anchors (positive signals of human writing)
const PERSONAL_ANCHORS = [
  /\b(arrived|delivery|delivered|shipped|received)\b/,
  /\b(day|week|month|year)s?\b/,
  /\b(used|using|using it|tried|bought|purchased|ordered)\b/,
  /\b(broke|stopped|broke down|returned|refund|exchanged)\b/,
  /\b(compared to|unlike|previously|before this|last time)\b/,
  /\b(my (old|previous|other)|our house|our family|my kids|my wife|my husband)\b/,
  /\b\d+\s*(days?|weeks?|months?|years?|hrs?|hours?)\b/,
  /\b(disappointed|surprised|impressed|frustrated|happy|annoyed)\b/,
];

function runRuleEngine(text) {
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 4);
  const sentenceCount = Math.max(sentences.length, 1);
  const avgSentLen = wordCount / sentenceCount;

  // Unique long-words for vocabulary diversity
  const longWords = (lower.match(/\b\w{5,}\b/g) || []);
  const uniqueLongWords = new Set(longWords);
  const lexicalDiversity = uniqueLongWords.size / Math.max(longWords.length, 1); // 0–1, lower = less diverse

  // Punctuation variety: commas, dashes, semicolons, parentheses
  const punctVariety = ((text.match(/[,;:()'"\-–—]/g) || []).length) / Math.max(wordCount, 1);

  // Personal pronouns
  const personalPronouns = (lower.match(/\b(i|my|me|we|our|mine|myself|ourselves)\b/g) || []).length;

  // Exclamation count
  const exclamationCount = (text.match(/!/g) || []).length;

  // --- Sentence-length variance (burstiness) ---
  const sentLengths = sentences.map(s => s.trim().split(/\s+/).filter(Boolean).length);
  const meanLen = sentLengths.reduce((a, b) => a + b, 0) / Math.max(sentLengths.length, 1);
  const variance = sentLengths.reduce((acc, l) => acc + Math.pow(l - meanLen, 2), 0) / Math.max(sentLengths.length, 1);
  const burstiness = Math.sqrt(variance); // std-dev of sentence lengths; humans > 3

  // --- Simulated perplexity proxy: % unique trigrams ---
  const trigrams = [];
  for (let i = 0; i < words.length - 2; i++) {
    trigrams.push(`${words[i]} ${words[i+1]} ${words[i+2]}`);
  }
  const uniqueTrigrams = new Set(trigrams);
  // High uniqueness → human-like; low uniqueness → templated
  const trigramDiversity = uniqueTrigrams.size / Math.max(trigrams.length, 1); // 0–1
  // Map to perplexity proxy 0–200 (higher = more unpredictable/human)
  const perplexity = Math.round(trigramDiversity * 200);

  // ── Count generic AI phrases ──────────────────────────────────────────────
  let genericPhraseCount = 0;
  const foundGenericPhrases = [];
  for (const phrase of AI_GENERIC_PHRASES) {
    if (lower.includes(phrase)) {
      genericPhraseCount++;
      foundGenericPhrases.push(`"${phrase}"`);
    }
  }

  // ── Count superlatives ────────────────────────────────────────────────────
  let superlativeCount = 0;
  const foundSuperlatives = [];
  for (const s of SUPERLATIVES) {
    const re = new RegExp(`\\b${s}\\b`, 'gi');
    const matches = text.match(re) || [];
    superlativeCount += matches.length;
    if (matches.length > 0) foundSuperlatives.push(s);
  }

  // ── Personal experience anchors present? ─────────────────────────────────
  const personalAnchorHits = PERSONAL_ANCHORS.filter(re => re.test(lower)).length;

  // ─────────────────────────────────────────────────────────────────────────
  // RULE TABLE — each rule: { label, weight, triggered, level, detail }
  // weight = points added to AI score when triggered
  // ─────────────────────────────────────────────────────────────────────────
  const rules = [];

  // R1: Long review (>150 words) — AI content is often verbose
  rules.push({
    id: 'R1', weight: 8, level: 'warning',
    triggered: wordCount > 150,
    label: 'Review length > 150 words',
    detail: `${wordCount} words — AI-generated reviews tend to be verbose`,
  });

  // R2: Generic AI phrases detected
  rules.push({
    id: 'R2', weight: Math.min(genericPhraseCount * 14, 35), level: 'danger',
    triggered: genericPhraseCount >= 1,
    label: 'Generic AI praise phrases detected',
    detail: `Found: ${foundGenericPhrases.slice(0, 3).join(', ')}${foundGenericPhrases.length > 3 ? ` +${foundGenericPhrases.length - 3} more` : ''}`,
  });

  // R3: Excessive promotional/superlative language
  rules.push({
    id: 'R3', weight: Math.min(superlativeCount * 8, 28), level: 'danger',
    triggered: superlativeCount >= 3,
    label: 'Excessive promotional/adjective-heavy language',
    detail: `${superlativeCount} superlatives used: ${foundSuperlatives.slice(0, 4).join(', ')}`,
  });

  // R4: Uniform sentence structure (low burstiness)
  rules.push({
    id: 'R4', weight: 12, level: 'warning',
    triggered: burstiness < 3.0 && sentenceCount >= 3,
    label: 'Uniform sentence structure detected',
    detail: `Sentence-length std-dev: ${burstiness.toFixed(1)} (human avg > 3.0)`,
  });

  // R5: Repetitive wording (low lexical diversity)
  rules.push({
    id: 'R5', weight: 14, level: 'danger',
    triggered: lexicalDiversity < 0.55,
    label: 'Low linguistic variation — repetitive wording',
    detail: `Vocabulary diversity: ${(lexicalDiversity * 100).toFixed(0)}% (human avg > 55%)`,
  });

  // R6: No personal experience details
  rules.push({
    id: 'R6', weight: 15, level: 'warning',
    triggered: personalAnchorHits < 2 && wordCount > 30,
    label: 'No personal experience details',
    detail: `Missing: delivery dates, usage duration, specific incidents, comparisons`,
  });

  // R7: Absence of first-person pronouns in a long review
  rules.push({
    id: 'R7', weight: 10, level: 'warning',
    triggered: personalPronouns < 2 && wordCount > 50,
    label: 'Lack of personal pronouns ("I", "my", "we")',
    detail: `Only ${personalPronouns} first-person reference(s) in ${wordCount} words`,
  });

  // R8: Unusually perfect punctuation (low variety)
  rules.push({
    id: 'R8', weight: 8, level: 'warning',
    triggered: punctVariety < 0.02 && wordCount > 40,
    label: 'Unusually perfect punctuation — no informal markers',
    detail: `Punctuation variety score: ${(punctVariety * 100).toFixed(1)}% (very uniform)`,
  });

  // R9: Excessive exclamations
  rules.push({
    id: 'R9', weight: 7, level: 'warning',
    triggered: exclamationCount >= 3,
    label: 'Unnatural exclamation pattern',
    detail: `${exclamationCount} exclamation marks — typical of templated promotional content`,
  });

  // R10: Low trigram diversity (templated phrasing)
  rules.push({
    id: 'R10', weight: 12, level: 'danger',
    triggered: trigramDiversity < 0.70 && wordCount > 30,
    label: 'Repetitive phrase structure — low trigram uniqueness',
    detail: `Trigram diversity: ${(trigramDiversity * 100).toFixed(0)}% — template-like sentence flow`,
  });

  // ── HUMAN-SIGNAL rules (reduce AI score) ──────────────────────────────────

  // H1: Rich personal experience
  rules.push({
    id: 'H1', weight: -16, level: 'info',
    triggered: personalAnchorHits >= 3,
    label: 'Personal experience details present',
    detail: `${personalAnchorHits} personal context markers found (dates, comparisons, incidents)`,
  });

  // H2: Good sentence burstiness (human variance)
  rules.push({
    id: 'H2', weight: -10, level: 'info',
    triggered: burstiness >= 4.5 && sentenceCount >= 3,
    label: 'Organic sentence length variance',
    detail: `Burstiness score: ${burstiness.toFixed(1)} — consistent with natural human writing`,
  });

  // H3: High lexical diversity
  rules.push({
    id: 'H3', weight: -8, level: 'info',
    triggered: lexicalDiversity >= 0.75,
    label: 'High vocabulary diversity',
    detail: `${(lexicalDiversity * 100).toFixed(0)}% vocabulary uniqueness — natural authorship`,
  });

  // H4: Personal pronouns present
  rules.push({
    id: 'H4', weight: -6, level: 'info',
    triggered: personalPronouns >= 4,
    label: 'Strong first-person voice',
    detail: `${personalPronouns} first-person references — consistent with authentic experience`,
  });

  // ── Compute final AI score ─────────────────────────────────────────────────
  // Base score starts at 15 (small prior for any text)
  const BASE = 15;
  const triggeredRules = rules.filter(r => r.triggered);
  const totalDelta = triggeredRules.reduce((acc, r) => acc + r.weight, 0);
  const rawAI = BASE + totalDelta;
  const aiScore = Math.min(97, Math.max(3, rawAI));
  const humanScore = 100 - aiScore;

  // Confidence: driven by how many rules fired and their magnitude
  const triggeredPositive = triggeredRules.filter(r => r.weight > 0);
  const triggeredNegative = triggeredRules.filter(r => r.weight < 0);
  // Higher agreement (more AI rules OR more Human rules, fewer mixed) = higher confidence
  const agreement = Math.abs(triggeredPositive.length - triggeredNegative.length);
  const rawConf = 55 + agreement * 7 + Math.min(Math.abs(totalDelta), 30);
  const confidence = Math.min(97, Math.max(52, rawConf));

  // Verdict thresholds
  let verdict = 'Human Written';
  if (aiScore >= 65) verdict = 'Likely AI Generated';
  else if (aiScore >= 38) verdict = 'Possibly AI Generated';

  // ── Build explainable reason list (only triggered rules, AI-increasing first) ──
  const positiveReasons = triggeredRules
    .filter(r => r.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .map(r => ({ text: r.label, detail: r.detail, weight: r.weight, level: r.level }));

  const negativeReasons = triggeredRules
    .filter(r => r.weight < 0)
    .map(r => ({ text: r.label, detail: r.detail, weight: r.weight, level: r.info || 'info' }));

  const reasons = [...positiveReasons, ...negativeReasons];

  // ── Radar data — derived from actual rule metrics (no random) ────────────
  const wordPatternAI   = Math.min(95, 20 + (100 - lexicalDiversity * 100) * 0.75);
  const sentLenAI       = Math.min(95, burstiness < 3 ? 80 : Math.max(15, 80 - burstiness * 8));
  const punctAI         = Math.min(95, punctVariety < 0.02 ? 85 : Math.max(10, 85 - punctVariety * 800));
  const nounPronounAI   = Math.min(95, personalPronouns < 2 ? 80 : Math.max(10, 80 - personalPronouns * 12));
  const adjRepeatAI     = Math.min(95, 10 + superlativeCount * 12 + genericPhraseCount * 8);

  const radarData = [
    { subject: 'Word Pattern',  AI: Math.round(wordPatternAI),  Human: Math.round(100 - wordPatternAI)  },
    { subject: 'Sent Length',   AI: Math.round(sentLenAI),       Human: Math.round(100 - sentLenAI)       },
    { subject: 'Punctuation',   AI: Math.round(punctAI),         Human: Math.round(100 - punctAI)         },
    { subject: 'Noun-Pronoun',  AI: Math.round(nounPronounAI),   Human: Math.round(100 - nounPronounAI)   },
    { subject: 'Adj Repeat',    AI: Math.round(adjRepeatAI),     Human: Math.round(100 - adjRepeatAI)     },
  ];

  return {
    aiScore,
    humanScore,
    confidence,
    verdict,
    reasons,
    radarData,
    perplexity,
    burstiness: parseFloat(burstiness.toFixed(1)),
    lexicalDiversity: parseFloat((lexicalDiversity * 100).toFixed(1)),
    wordCount,
    genericPhraseCount,
    superlativeCount,
    personalAnchorHits,
    triggeredRules,
    pieData: [
      { name: 'AI Score',    value: aiScore,    color: '#EF4444' },
      { name: 'Human Score', value: humanScore, color: '#10B981' },
    ],
    timestamp: new Date(),
  };
}

// ─── History entry ─────────────────────────────────────────────────────────────
function HistoryItem({ item, index, onExpand, isExpanded }) {
  const clsMap = {
    'Likely AI Generated':   'text-red-400 bg-red-500/10 border-red-500/20',
    'Possibly AI Generated': 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    'Human Written':         'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  };
  const cls = clsMap[item.verdict] || clsMap['Mixed'];
  const timeStr = item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--';
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden transition-all duration-200 hover:border-gray-700">
      <button onClick={() => onExpand(index)} className="w-full flex items-center justify-between px-4 py-3 text-left gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[10px] font-bold text-gray-600 font-mono shrink-0">#{String(index + 1).padStart(2, '0')}</span>
          <p className="text-xs text-gray-300 truncate">{item.text}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:flex items-center gap-1 text-[10px] text-gray-600">
            <Clock size={9} />{timeStr}
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${cls}`}>{item.verdict}</span>
          <span className="text-xs font-mono font-bold" style={{ color: item.aiScore >= 65 ? '#EF4444' : item.aiScore >= 35 ? '#F59E0B' : '#10B981' }}>
            {item.aiScore}%
          </span>
          {isExpanded ? <ChevronUp size={13} className="text-gray-500" /> : <ChevronDown size={13} className="text-gray-500" />}
        </div>
      </button>
      {isExpanded && (
        <div className="border-t border-gray-800 px-4 py-4 space-y-3 animate-card-in">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'AI Score', value: item.aiScore, color: '#EF4444' },
              { label: 'Human Score', value: item.humanScore, color: '#10B981' },
              { label: 'Confidence', value: item.confidence, color: '#06B6D4' },
            ].map((m, i) => (
              <div key={i} className="bg-gray-950 rounded-xl p-3 text-center">
                <p className="text-[10px] text-gray-500 mb-1">{m.label}</p>
                <p className="text-lg font-black" style={{ color: m.color }}>{m.value}%</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(item.reasons || []).map((r, i) => <ReasonTag key={i} text={r.text} level={r.level} />)}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Distribution data ─────────────────────────────────────────────────────────
const DISTRIBUTION_DATA = [
  { name: '0%', human: 95, ai: 5 }, { name: '10%', human: 92, ai: 8 },
  { name: '20%', human: 88, ai: 12 }, { name: '30%', human: 75, ai: 25 },
  { name: '40%', human: 62, ai: 45 }, { name: '50%', human: 45, ai: 68 },
  { name: '60%', human: 28, ai: 82 }, { name: '75%', human: 12, ai: 91 },
  { name: '90%', human: 5, ai: 96 }, { name: '100%', human: 2, ai: 98 },
];

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function AIReviewDetection({ latestAnalysisResult, setLatestAnalysisResult }) {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [expandedHistory, setExpandedHistory] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [metadata, setMetadata] = useState(null);
  const resultRef = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ai_detect_history');
      if (saved) setHistory(JSON.parse(saved));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (latestAnalysisResult && latestAnalysisResult.text) {
      const textToAnalyze = latestAnalysisResult.text;
      setInputText(textToAnalyze);
      setCharCount(textToAnalyze.length);
      
      setMetadata({
        productName: latestAnalysisResult.productName,
        category: latestAnalysisResult.category,
        rating: latestAnalysisResult.rating
      });
      
      const triggerPreanalyzed = async () => {
        setLoading(true);
        setResult(null);
        await new Promise(r => setTimeout(r, 600));
        
        const ruleResult = runRuleEngine(textToAnalyze);
        
        const finalAiScore = latestAnalysisResult.aiScore !== undefined ? latestAnalysisResult.aiScore : ruleResult.aiScore;
        const finalHumanScore = 100 - finalAiScore;
        const finalConfidence = latestAnalysisResult.confidence !== undefined ? latestAnalysisResult.confidence : ruleResult.confidence;
        
        let finalVerdict = ruleResult.verdict;
        if (finalAiScore >= 65) {
          finalVerdict = 'Likely AI Generated';
        } else if (finalAiScore >= 38) {
          finalVerdict = 'Possibly AI Generated';
        } else {
          finalVerdict = 'Human Written';
        }

        const analysisResult = {
          ...ruleResult,
          aiScore: finalAiScore,
          humanScore: finalHumanScore,
          confidence: finalConfidence,
          verdict: finalVerdict,
          pieData: [
            { name: 'AI Score',    value: finalAiScore,    color: '#EF4444' },
            { name: 'Human Score', value: finalHumanScore, color: '#10B981' },
          ],
          apiExplanation: latestAnalysisResult.explanation || null,
          fromApi: true,
          text: textToAnalyze
        };
        setResult(analysisResult);
        
        setHistory(prev => {
          if (prev.some(h => h.text === textToAnalyze)) return prev;
          const newHistory = [analysisResult, ...prev].slice(0, 20);
          try { localStorage.setItem('ai_detect_history', JSON.stringify(newHistory)); } catch {}
          return newHistory;
        });
        
        setLoading(false);
        setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
      };
      
      triggerPreanalyzed();
      
      if (setLatestAnalysisResult) {
        setLatestAnalysisResult(null);
      }
    }
  }, [latestAnalysisResult, setLatestAnalysisResult]);

  const saveHistory = (newHistory) => {
    setHistory(newHistory);
    try { localStorage.setItem('ai_detect_history', JSON.stringify(newHistory.slice(0, 20))); } catch { /* ignore */ }
  };

  const handleTextChange = (e) => { setInputText(e.target.value); setCharCount(e.target.value.length); };

  const handleSampleFill = (text) => { setInputText(text); setCharCount(text.length); setResult(null); };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    setLoading(true);
    setResult(null);

    // Always run the deterministic rule-based engine first
    // Simulate async processing delay (makes the UX feel responsive)
    await new Promise(r => setTimeout(r, 800));
    const ruleResult = runRuleEngine(inputText);

    // Optionally enrich with Flask backend explanation (non-blocking)
    let apiExplanation = null;
    let fromApi = false;
    let finalAiScore = ruleResult.aiScore;
    let finalHumanScore = ruleResult.humanScore;
    let finalConfidence = ruleResult.confidence;
    let finalVerdict = ruleResult.verdict;

    try {
      const apiData = await ApiService.scanText(inputText);
      apiExplanation = apiData.explanation || null;
      fromApi = true;

      // Extract backend values
      const pred = apiData.prediction || 'Genuine';
      const conf = apiData.confidenceScore !== undefined ? apiData.confidenceScore : 0.95;
      
      // Calculate scores using backend values
      if (pred.toLowerCase().startsWith('f') || pred.toLowerCase().startsWith('s')) {
        finalAiScore = Math.round(conf * 100);
      } else {
        finalAiScore = Math.round((1 - conf) * 100);
      }
      finalHumanScore = 100 - finalAiScore;
      finalConfidence = Math.round(conf * 100);

      if (finalAiScore >= 65) {
        finalVerdict = 'Likely AI Generated';
      } else if (finalAiScore >= 38) {
        finalVerdict = 'Possibly AI Generated';
      } else {
        finalVerdict = 'Human Written';
      }
    } catch (err) {
      console.warn("Backend scan failed, using rule engine fallback:", err);
    }

    const analysisResult = { 
      ...ruleResult, 
      aiScore: finalAiScore,
      humanScore: finalHumanScore,
      confidence: finalConfidence,
      verdict: finalVerdict,
      pieData: [
        { name: 'AI Score',    value: finalAiScore,    color: '#EF4444' },
        { name: 'Human Score', value: finalHumanScore, color: '#10B981' },
      ],
      apiExplanation, 
      fromApi, 
      text: inputText 
    };

    setResult(analysisResult);
    const newHistory = [analysisResult, ...history].slice(0, 20);
    saveHistory(newHistory);
    setLoading(false);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
  };

  const handleReset = () => { setInputText(''); setCharCount(0); setResult(null); setMetadata(null); };

  const handleCopy = () => {
    navigator.clipboard.writeText(inputText).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center shrink-0">
              <Brain size={15} className="text-white" />
            </div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">AI Review Detection</h1>
          </div>
          <p className="text-xs text-gray-500 ml-10">Detect AI-generated content using linguistic analysis &amp; pattern recognition</p>
        </div>
        <div className="flex items-center gap-2 ml-10 sm:ml-0">
          {result?.fromApi && <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-full">✓ Live API</span>}
          {result && !result.fromApi && <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-1 rounded-full">◈ Local Analysis</span>}
          <button onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white bg-gray-900 border border-gray-800 hover:border-gray-700 px-3 py-1.5 rounded-lg transition-colors">
            <History size={13} />
            History
            {history.length > 0 && (
              <span className="text-[10px] font-bold bg-primary/20 text-primary-light px-1.5 py-0.5 rounded-full">{history.length}</span>
            )}
          </button>
        </div>
      </div>

      {/* If transferred review metadata exists, show it */}
      {metadata && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex flex-wrap gap-6 items-center shadow-md">
          <div className="flex items-center gap-2">
            <Package size={14} className="text-accent" />
            <span className="text-xs font-semibold text-white">Product:</span>
            <span className="text-xs text-gray-300 font-bold">{metadata.productName || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2 border-l border-gray-800 pl-6">
            <Tag size={14} className="text-accent" />
            <span className="text-xs font-semibold text-white">Category:</span>
            <span className="text-xs text-gray-350">{metadata.category || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2 border-l border-gray-800 pl-6">
            <Star size={14} className="text-warning" />
            <span className="text-xs font-semibold text-white">Rating:</span>
            <span className="text-xs font-bold text-warning">{metadata.rating || 'N/A'}.0 ★</span>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: 'Trigram Perplexity',
            value: result ? result.perplexity : '—',
            icon: <BookOpen size={14} className="text-accent" />,
            sub: result ? (result.perplexity < 70 ? '⚠ Low — templated phrasing detected' : '✓ High — natural linguistic entropy') : 'Higher = more human-like unpredictability',
            color: result ? (result.perplexity < 70 ? '#EF4444' : '#10B981') : '#6b7280',
          },
          {
            label: 'Sentence Burstiness',
            value: result ? result.burstiness.toFixed(1) : '—',
            icon: <PenTool size={14} className="text-primary-light" />,
            sub: result ? (result.burstiness < 3 ? '⚠ Uniform — AI-like sentence lengths' : '✓ Varied — human-like length variance') : 'Humans = high variance, AI = uniform',
            color: result ? (result.burstiness < 3 ? '#EF4444' : '#10B981') : '#6b7280',
          },
          {
            label: 'Lexical Diversity',
            value: result ? `${result.lexicalDiversity}%` : '—',
            icon: <TrendingUp size={14} className="text-success" />,
            sub: result ? (result.lexicalDiversity < 55 ? '⚠ Low — repetitive vocabulary pattern' : '✓ Good — varied word choice') : 'Unique long-words vs total — higher is better',
            color: result ? (result.lexicalDiversity < 55 ? '#EF4444' : '#10B981') : '#6b7280',
          },
        ].map((card, i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between min-h-[100px] shadow-md hover:border-gray-700 transition-colors">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono leading-tight">{card.label}</span>
              {card.icon}
            </div>
            <div className="mt-2">
              <p className="text-2xl font-extrabold font-mono" style={{ color: card.color }}>{card.value}</p>
              <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sample quick-fill */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={12} className="text-accent" />
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Sample Reviews — Quick Fill</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {SAMPLE_REVIEWS.map((s, i) => {
            const cls = s.color === 'success'
              ? 'border-emerald-500/30 hover:border-emerald-500/60 hover:bg-emerald-500/5 text-emerald-400'
              : s.color === 'warning'
              ? 'border-amber-500/30 hover:border-amber-500/60 hover:bg-amber-500/5 text-amber-400'
              : 'border-red-500/30 hover:border-red-500/60 hover:bg-red-500/5 text-red-400';
            return (
              <button key={i} onClick={() => handleSampleFill(s.text)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all ${cls}`}>
                <span className="text-base leading-none">{s.emoji}</span>
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* LEFT — Input + results */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-xl">
            <div className="flex justify-between items-center border-b border-gray-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Cpu size={14} className="text-accent" />
                Review Input Analyzer
              </h3>
              <div className="flex items-center gap-1.5">
                {inputText && (
                  <button onClick={handleCopy} title="Copy" className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors">
                    <Copy size={12} />
                  </button>
                )}
                {inputText && (
                  <button onClick={handleReset} title="Clear" className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                    <RotateCcw size={12} />
                  </button>
                )}
              </div>
            </div>
            <form onSubmit={handleAnalyze} className="space-y-4">
              <div className="relative">
                <textarea required rows={8} value={inputText} onChange={handleTextChange}
                  placeholder="Paste any product or service review here to detect whether it was written by a human or an AI system…"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 resize-none scrollbar-thin transition-colors" />
                <span className="absolute bottom-3 right-3 text-[10px] text-gray-600 font-mono">{charCount} chars</span>
              </div>
              {copied && <p className="text-[11px] text-emerald-400 text-center">✓ Copied to clipboard</p>}
              <button type="submit" disabled={loading || !inputText.trim()}
                className="w-full py-3 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-primary/25 flex items-center justify-center gap-2 active:scale-[0.98]">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Analyzing linguistic patterns…</>
                ) : (
                  <><Zap size={14} />Analyze Review</>
                )}
              </button>
            </form>
          </div>

          {/* Results */}
          {result && !loading && (
            <div ref={resultRef} className="space-y-4 animate-card-in">
              {/* Verdict + bars */}
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <BarChart3 size={14} className="text-accent" />Detection Results
                  </h3>
                  <VerdictBadge verdict={result.verdict} />
                </div>
                <div className="space-y-3">
                  <ScoreBar value={result.aiScore} colorHex="#EF4444" label="AI Written Score" />
                  <ScoreBar value={result.humanScore} colorHex="#10B981" label="Human Written Score" />
                  <ScoreBar value={result.confidence} colorHex="#06B6D4" label="Confidence Score" />
                </div>
                {/* Gauges */}
                <div className="flex justify-around pt-3 border-t border-gray-800">
                  <div className="text-center">
                    <GaugeChart value={result.aiScore} color="#EF4444" label="AI Score" size={130} />
                    <p className="text-[10px] text-red-400 font-bold mt-1">AI Generated</p>
                  </div>
                  <div className="text-center">
                    <GaugeChart value={result.humanScore} color="#10B981" label="Human Score" size={130} />
                    <p className="text-[10px] text-emerald-400 font-bold mt-1">Human Written</p>
                  </div>
                  <div className="text-center hidden sm:block">
                    <GaugeChart value={result.confidence} color="#06B6D4" label="Confidence" size={130} />
                    <p className="text-[10px] text-cyan-400 font-bold mt-1">Confidence</p>
                  </div>
                </div>
              </div>

              {/* Explainable AI section */}
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <MessageSquareWarning size={14} className="text-warning" />
                    Explainable AI — Detection Signals
                  </h3>
                  <span className="text-[10px] font-mono text-gray-500 bg-gray-800 px-2 py-1 rounded-lg">
                    {result.reasons.filter(r => r.weight > 0).length} AI signals · {result.reasons.filter(r => r.weight < 0).length} human signals
                  </span>
                </div>

                {/* AI-increasing signals */}
                {result.reasons.filter(r => r.weight > 0).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">↑ AI Score Factors</p>
                    <div className="space-y-1.5">
                      {result.reasons.filter(r => r.weight > 0).map((r, i) => (
                        <div key={i} className="flex items-start gap-3 p-2.5 rounded-xl bg-gray-950 border border-gray-800 hover:border-gray-700 transition-colors">
                          <div className="shrink-0 mt-0.5">
                            {r.level === 'danger'
                              ? <XCircle size={13} className="text-red-400" />
                              : <AlertTriangle size={13} className="text-amber-400" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-semibold text-gray-200">{r.text}</p>
                            <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">{r.detail}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <span className="text-[10px] font-bold font-mono text-red-400">+{r.weight}pts</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Human-signal factors */}
                {result.reasons.filter(r => r.weight < 0).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">↓ Human Signal Factors</p>
                    <div className="space-y-1.5">
                      {result.reasons.filter(r => r.weight < 0).map((r, i) => (
                        <div key={i} className="flex items-start gap-3 p-2.5 rounded-xl bg-gray-950 border border-emerald-900/30 hover:border-emerald-800/40 transition-colors">
                          <Eye size={13} className="text-cyan-400 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-semibold text-gray-200">{r.text}</p>
                            <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">{r.detail}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <span className="text-[10px] font-bold font-mono text-emerald-400">{r.weight}pts</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.reasons.length === 0 && (
                  <p className="text-xs text-gray-500 py-2">No signals triggered. Review may be too short to analyze.</p>
                )}

                {/* Score contribution summary */}
                <div className="pt-3 border-t border-gray-800">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-gray-950 rounded-xl p-2.5">
                      <p className="text-[10px] text-gray-500 mb-1">Base Score</p>
                      <p className="text-sm font-black text-gray-400">15pts</p>
                    </div>
                    <div className="bg-gray-950 rounded-xl p-2.5">
                      <p className="text-[10px] text-gray-500 mb-1">Rule Delta</p>
                      <p className={`text-sm font-black ${ (result.aiScore - 15) >= 0 ? 'text-red-400' : 'text-emerald-400' }`}>
                        {(result.aiScore - 15) >= 0 ? '+' : ''}{result.aiScore - 15}pts
                      </p>
                    </div>
                    <div className="bg-gray-950 rounded-xl p-2.5">
                      <p className="text-[10px] text-gray-500 mb-1">Final AI Score</p>
                      <p className="text-sm font-black text-red-400">{result.aiScore}%</p>
                    </div>
                  </div>
                </div>

                {result.apiExplanation && (
                  <div className="pt-2 border-t border-gray-800">
                    <p className="text-[11px] text-gray-400">
                      <span className="font-semibold text-gray-300">Flask Backend: </span>{result.apiExplanation}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT — Charts column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Donut pie */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center gap-2 border-b border-gray-800 pb-3 mb-3">
              <ShieldAlert size={14} className="text-primary-light" />
              <h3 className="text-sm font-bold text-white">AI vs Human Split</h3>
            </div>
            {result ? (
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={result.pieData} cx="50%" cy="50%" innerRadius={52} outerRadius={75} paddingAngle={3} dataKey="value">
                      {result.pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', borderRadius: '8px', fontSize: '12px' }} formatter={v => [`${v}%`]} />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[200px] flex flex-col items-center justify-center gap-2">
                <div className="w-16 h-16 rounded-full border-4 border-gray-800 border-t-primary animate-spin opacity-30" />
                <p className="text-[11px] text-gray-600 text-center">Analyze a review to see<br />the AI vs Human split</p>
              </div>
            )}
          </div>

          {/* Radar chart (only after analysis) */}
          {result && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-xl animate-card-in">
              <div className="flex items-center gap-2 border-b border-gray-800 pb-3 mb-3">
                <Brain size={14} className="text-accent" />
                <h3 className="text-sm font-bold text-white">Linguistic Radar</h3>
              </div>
              <div className="h-[210px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="72%" data={result.radarData}>
                    <PolarGrid stroke="#1f2937" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 9 }} />
                    <Radar name="AI" dataKey="AI" stroke="#EF4444" fill="#EF4444" fillOpacity={0.2} />
                    <Radar name="Human" dataKey="Human" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                    <Legend iconSize={8} wrapperStyle={{ fontSize: '10px', color: '#9ca3af' }} />
                    <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', borderRadius: '8px', fontSize: '11px' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Probability distribution */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center gap-2 border-b border-gray-800 pb-3 mb-3">
              <Cpu size={14} className="text-primary-light" />
              <h3 className="text-sm font-bold text-white">Probability Density</h3>
            </div>
            <p className="text-[10px] text-gray-500 mb-3 leading-relaxed">
              AI vs Human linguistic feature density curves across the detection model.
            </p>
            <div className="h-[160px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DISTRIBUTION_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="name" stroke="#4b5563" tickLine={false} tick={{ fontSize: 9 }} />
                  <YAxis stroke="#4b5563" tickLine={false} tick={{ fontSize: 9 }} />
                  <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', borderRadius: '8px', fontSize: '11px' }} />
                  <Area type="monotone" dataKey="human" name="Human" stroke="#10B981" fill="#10B981" fillOpacity={0.12} strokeWidth={1.5} />
                  <Area type="monotone" dataKey="ai" name="AI" stroke="#EF4444" fill="#EF4444" fillOpacity={0.12} strokeWidth={1.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* History Section */}
      {showHistory && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4 animate-card-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <History size={14} className="text-accent" />
              Analysis History
              <span className="text-[10px] font-mono text-gray-500">({history.length} entries)</span>
            </h3>
            {history.length > 0 && (
              <button onClick={() => { saveHistory([]); setExpandedHistory(null); }}
                className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-red-400 hover:bg-red-500/10 px-3 py-1.5 rounded-lg border border-gray-800 hover:border-red-500/20 transition-all">
                <Trash2 size={11} />Clear All
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <div className="text-center py-10 text-gray-600">
              <History size={30} className="mx-auto mb-3 opacity-25" />
              <p className="text-sm">No analyses yet. Analyze a review to see history here.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[480px] overflow-y-auto scrollbar-thin pr-1">
              {history.map((item, idx) => (
                <HistoryItem key={idx} item={item} index={idx}
                  onExpand={i => setExpandedHistory(expandedHistory === i ? null : i)}
                  isExpanded={expandedHistory === idx} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
