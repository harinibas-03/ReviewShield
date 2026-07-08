import React, { useState } from 'react';
import TrustScoreGauge from '../components/TrustScoreGauge';
import { ShieldCheck, Info, Calendar, Clock, PenTool, Brain, AlertTriangle } from 'lucide-react';

const PRESET_EXPLANATIONS = [
  {
    id: "EX-01",
    label: "Coordinated Bot Cluster Example",
    text: "This product is literally the best smart watch ever purchased!! Changed my life completely, absolute masterpiece of design, recommended to everyone!!",
    trust: 12,
    verdict: "fake",
    features: [
      {
        title: "Account Age Profiling",
        score: 95,
        desc: "The reviewer account was registered 3 days prior to posting. Normal verification cycles average 180+ days.",
        icon: Calendar,
        color: "text-danger border-danger/25 bg-danger/10"
      },
      {
        title: "Temporal Coordination",
        score: 91,
        desc: "This review timing aligns perfectly within 18 seconds of 12 other reviewer accounts targeting the same catalog seller.",
        icon: Clock,
        color: "text-danger border-danger/25 bg-danger/10"
      },
      {
        title: "Writing Style Cosine Match",
        score: 94,
        desc: "BERT embedding cosine similarity matches the boilerplate syntax of known review-bot spinner templates at 94%.",
        icon: PenTool,
        color: "text-danger border-danger/25 bg-danger/10"
      },
      {
        title: "AI Predictability Probability",
        score: 87,
        desc: "Lexical perplexity index is extremely low (14.2), indicating a high likelihood of machine-generated text.",
        icon: Brain,
        color: "text-danger border-danger/25 bg-danger/10"
      }
    ],
    summary: "This review exhibits clear signatures of coordinated spam botnet activities. The writing style matches repetitive templates, is posted by an account registered only 3 days ago, and coordinates tightly with 12 other accounts in timing. Recommendation: Flag account and delete review."
  },
  {
    id: "EX-02",
    label: "Suspicious Deal Hunter Example",
    text: "Decent quality, arrived fine. But the charging cable is super short. Overall a good buy for the discount price.",
    trust: 54,
    verdict: "suspicious",
    features: [
      {
        title: "Account Age Profiling",
        score: 42,
        desc: "Account age is 45 days. The user has a pattern of posting only 5-star reviews with minimal text lengths.",
        icon: Calendar,
        color: "text-warning border-warning/25 bg-warning/10"
      },
      {
        title: "Temporal Coordination",
        score: 31,
        desc: "Review submitted during an active lighting deal campaign, correlating with a minor spike in category traffic.",
        icon: Clock,
        color: "text-gray-400 border-gray-800 bg-gray-950"
      },
      {
        title: "Writing Style Cosine Match",
        score: 52,
        desc: "Linguistic vectors show some general phrase matches, but include product specifics (short cable, discount).",
        icon: PenTool,
        color: "text-warning border-warning/25 bg-warning/10"
      },
      {
        title: "AI Predictability Probability",
        score: 38,
        desc: "Standard sentence structures. Perplexity score is moderate (68.5), indicating a human writer but template-assisted behavior.",
        icon: Brain,
        color: "text-gray-400 border-gray-800 bg-gray-950"
      }
    ],
    summary: "The review shows some minor stylistic and temporal markers related to promotional campaign incentives. However, it contains specific product criticisms (short cable) indicating an actual user wrote it. Recommendation: Monitor account for ongoing review volume spikes."
  },
  {
    id: "EX-03",
    label: "Verified Organic Review Example",
    text: "I bought these gym weights two weeks ago. Assembly was a bit painful since the wrench provided is tiny, but the stability is great.",
    trust: 92,
    verdict: "genuine",
    features: [
      {
        title: "Account Age Profiling",
        score: 8,
        desc: "Account age is 540 days with regular verified purchasing activity. Low risk profile.",
        icon: Calendar,
        color: "text-success border-success/25 bg-success/10"
      },
      {
        title: "Temporal Coordination",
        score: 12,
        desc: "Review posted 14 days after purchase, representing a normal usage-validation interval before review submission.",
        icon: Clock,
        color: "text-success border-success/25 bg-success/10"
      },
      {
        title: "Writing Style Cosine Match",
        score: 15,
        desc: "Linguistic cosine similarity matches standard human text variations. Minimal template overlap.",
        icon: PenTool,
        color: "text-success border-success/25 bg-success/10"
      },
      {
        title: "AI Predictability Probability",
        score: 11,
        desc: "High perplexity (142.3) and high burstiness (7.2). Syntactic patterns represent natural organic human speech.",
        icon: Brain,
        color: "text-success border-success/25 bg-success/10"
      }
    ],
    summary: "This review has a high trust rating (92%). The account has a verified long-standing history, the timing interval fits normal product usage, and lexical parameters show organic human style complexity. Recommendation: Approve posting."
  }
];

export default function ExplainableAIPage() {
  const [selectedPresetId, setSelectedPresetId] = useState("EX-01");
  const selectedPreset = PRESET_EXPLANATIONS.find(e => e.id === selectedPresetId) || PRESET_EXPLANATIONS[0];

  return (
    <div className="space-y-6">
      {/* Target Selector */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Info size={16} className="text-accent" />
            <span>Select Review Diagnostics Template</span>
          </h3>
          <p className="text-xs text-gray-500 mt-1">Examine calculated diagnostic models for demonstration</p>
        </div>
        <select
          value={selectedPresetId}
          onChange={(e) => setSelectedPresetId(e.target.value)}
          className="bg-gray-950 border border-gray-850 rounded-xl px-4 py-2 text-xs text-gray-300 focus:outline-none w-full sm:w-64"
        >
          {PRESET_EXPLANATIONS.map(p => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </div>

      {/* Review Header card */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent"></div>
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-3 flex-1">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">Review Text Under Diagnostics</span>
            <p className="text-base text-white font-medium italic">"{selectedPreset.text}"</p>
          </div>
          <div className="shrink-0 flex items-center gap-4 border-l border-gray-850 pl-6">
            <TrustScoreGauge score={selectedPreset.trust} size={130} />
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {selectedPreset.features.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <div key={idx} className="bg-gray-900 border border-gray-800 rounded-3xl p-5 shadow-xl flex gap-4">
              <div className={`w-11 h-11 rounded-xl shrink-0 flex items-center justify-center border ${feat.color}`}>
                <Icon size={18} />
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">{feat.title}</h4>
                  <span className="text-xs font-bold font-mono text-white">{feat.score}% risk</span>
                </div>
                <div className="h-1.5 bg-gray-950 rounded-full overflow-hidden">
                  <div className="h-full bg-danger rounded-full" style={{ width: `${feat.score}%`, backgroundColor: feat.score > 70 ? '#EF4444' : feat.score > 40 ? '#F59E0B' : '#10B981' }}></div>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed mt-2">{feat.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Natural Language Summary Explainer Card */}
      <div className="bg-gray-900/60 border border-primary/20 bg-gradient-to-tr from-primary/5 to-accent/5 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-primary/10 border border-primary/20 text-accent rounded-xl flex items-center justify-center shrink-0">
            <ShieldCheck size={20} className="text-glow-accent animate-pulse" />
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Explainable AI Diagnostic Verdict Summary</span>
            </h4>
            <p className="text-xs text-gray-300 leading-relaxed font-sans">{selectedPreset.summary}</p>
          </div>
        </div>
      </div>

    </div>
  );
}
