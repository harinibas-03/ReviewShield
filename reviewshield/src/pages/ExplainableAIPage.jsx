import React, { useState } from 'react';
import TrustScoreGauge from '../components/TrustScoreGauge';
import { ShieldCheck, Info, Calendar, Clock, PenTool, Brain, AlertTriangle, Tag, Package, Star, FileText, Bot } from 'lucide-react';

const PRESET_EXPLANATIONS = [
  {
    id: "EX-01",
    label: "Coordinated Bot Cluster Example",
    text: "This product is literally the best smart watch ever purchased!! Changed my life completely, absolute masterpiece of design, recommended to everyone!!",
    trust: 12,
    verdict: "fake",
    productName: "Premium Smart Watch Series 7",
    category: "Electronics",
    rating: 5.0,
    sentiment: "Positive",
    writingStyle: "Robotic",
    timelineStatus: "Valid",
    ratingMismatch: false,
    ratingMismatchText: "",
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
    productName: "Fast Charging USB-C Cable",
    category: "Electronics",
    rating: 4.0,
    sentiment: "Positive",
    writingStyle: "Promotional",
    timelineStatus: "Valid",
    ratingMismatch: false,
    ratingMismatchText: "",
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
    productName: "Hex Dumbbell Set (Pair)",
    category: "Fitness",
    rating: 4.0,
    sentiment: "Positive",
    writingStyle: "Natural",
    timelineStatus: "Valid",
    ratingMismatch: false,
    ratingMismatchText: "",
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

export default function ExplainableAIPage({ latestAnalysisResult, onNavigate, setLatestAnalysisResult }) {
  const handleOpenAiDetection = () => {
    if (setLatestAnalysisResult && selectedPreset) {
      setLatestAnalysisResult({
        text: selectedPreset.text,
        trustScore: selectedPreset.trust,
        verdict: selectedPreset.verdict,
        productName: selectedPreset.productName,
        category: selectedPreset.category,
        rating: selectedPreset.rating,
        sentiment: selectedPreset.sentiment,
        timelineStatus: selectedPreset.timelineStatus,
        ratingMismatch: selectedPreset.ratingMismatch,
        ratingMismatchText: selectedPreset.ratingMismatchText,
        explanation: selectedPreset.summary,
        aiScore: selectedPreset.id === 'LATEST' ? latestAnalysisResult.aiScore : (100 - selectedPreset.trust),
        confidence: selectedPreset.id === 'LATEST' ? (latestAnalysisResult.humanProbability || latestAnalysisResult.confidence) : (selectedPreset.verdict === 'genuine' ? selectedPreset.trust : (100 - selectedPreset.trust))
      });
    }
    if (onNavigate) {
      onNavigate('ai-detect');
    }
  };
  const latestPreset = latestAnalysisResult ? {
    id: "LATEST",
    label: "Latest Checked Review",
    text: latestAnalysisResult.text,
    trust: latestAnalysisResult.trustScore,
    verdict: latestAnalysisResult.verdict,
    productName: latestAnalysisResult.productName || 'Store Item',
    category: latestAnalysisResult.category || 'Electronics',
    rating: latestAnalysisResult.rating || 5.0,
    sentiment: latestAnalysisResult.sentiment || 'N/A',
    writingStyle: latestAnalysisResult.verdict === 'genuine' ? 'Natural' : latestAnalysisResult.verdict === 'suspicious' ? 'Promotional' : 'Robotic',
    timelineStatus: latestAnalysisResult.timelineStatus || 'Valid',
    ratingMismatch: latestAnalysisResult.ratingMismatch || false,
    ratingMismatchText: latestAnalysisResult.ratingMismatchText || '',
    features: [
      {
        title: "Account Age Profiling",
        score: latestAnalysisResult.verdict === 'fake' ? 95 : latestAnalysisResult.verdict === 'suspicious' ? 42 : 8,
        desc: latestAnalysisResult.verdict === 'fake' 
          ? "The reviewer account was registered recently. Normal verification cycles average 180+ days."
          : latestAnalysisResult.verdict === 'suspicious'
          ? "Account age is low. The user has a pattern of posting only 5-star reviews."
          : "Account age indicates long-standing history with regular verified purchasing activity.",
        icon: Calendar,
        color: latestAnalysisResult.verdict === 'fake' 
          ? "text-danger border-danger/25 bg-danger/10"
          : latestAnalysisResult.verdict === 'suspicious'
          ? "text-warning border-warning/25 bg-warning/10"
          : "text-success border-success/25 bg-success/10"
      },
      {
        title: "Temporal Coordination",
        score: latestAnalysisResult.verdict === 'fake' ? 91 : latestAnalysisResult.verdict === 'suspicious' ? 31 : 12,
        desc: latestAnalysisResult.verdict === 'fake'
          ? "Timing aligns perfectly with coordinated reviewer accounts targeting the same seller catalog."
          : latestAnalysisResult.verdict === 'suspicious'
          ? "Review submitted during active campaign deal, correlating with minor traffic spikes."
          : "Review posted after typical usage-validation interval, representing normal organic pattern.",
        icon: Clock,
        color: latestAnalysisResult.verdict === 'fake' 
          ? "text-danger border-danger/25 bg-danger/10"
          : latestAnalysisResult.verdict === 'suspicious'
          ? "text-gray-400 border-gray-850 bg-gray-950"
          : "text-success border-success/25 bg-success/10"
      },
      {
        title: "Writing Style Cosine Match",
        score: latestAnalysisResult.verdict === 'fake' ? 94 : latestAnalysisResult.verdict === 'suspicious' ? 52 : 15,
        desc: latestAnalysisResult.verdict === 'fake'
          ? "BERT embedding cosine similarity matches the boilerplate syntax of known review-bot templates."
          : latestAnalysisResult.verdict === 'suspicious'
          ? "Linguistic vectors show phrase matches, but include product specifics."
          : "Linguistic cosine similarity matches standard human text variations. Minimal template overlap.",
        icon: PenTool,
        color: latestAnalysisResult.verdict === 'fake' 
          ? "text-danger border-danger/25 bg-danger/10"
          : latestAnalysisResult.verdict === 'suspicious'
          ? "text-warning border-warning/25 bg-warning/10"
          : "text-success border-success/25 bg-success/10"
      },
      {
        title: "AI Predictability Probability",
        score: latestAnalysisResult.verdict === 'fake' ? 87 : latestAnalysisResult.verdict === 'suspicious' ? 38 : 11,
        desc: latestAnalysisResult.verdict === 'fake'
          ? "Lexical perplexity index is extremely low, indicating machine-generated text."
          : latestAnalysisResult.verdict === 'suspicious'
          ? "Standard sentence structures indicating potential template-assisted human behavior."
          : "High perplexity and high burstiness. Syntactic patterns represent natural organic human speech.",
        icon: Brain,
        color: latestAnalysisResult.verdict === 'fake' 
          ? "text-danger border-danger/25 bg-danger/10"
          : latestAnalysisResult.verdict === 'suspicious'
          ? "text-gray-400 border-gray-850 bg-gray-950"
          : "text-success border-success/25 bg-success/10"
      }
    ],
    summary: latestAnalysisResult.reasons ? latestAnalysisResult.reasons.join(". ") : "AI analysis verified against linguistic corpus."
  } : null;

  const [selectedPresetId, setSelectedPresetId] = useState(() => latestAnalysisResult ? "LATEST" : "EX-01");
  const selectedPreset = selectedPresetId === "LATEST" && latestPreset
    ? latestPreset
    : PRESET_EXPLANATIONS.find(e => e.id === selectedPresetId) || PRESET_EXPLANATIONS[0];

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
          {latestAnalysisResult && (
            <option value="LATEST">Latest Checked Review</option>
          )}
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

      {/* Review Insights Section */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex items-center gap-2 border-b border-gray-850 pb-3 mb-4">
          <Info size={16} className="text-accent" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Review Insights</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Product Name */}
          <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-1.5">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Package size={12} className="text-accent" />
              Product Name
            </span>
            <span className="text-sm font-bold text-white block truncate">
              {selectedPreset.productName || 'N/A'}
            </span>
          </div>

          {/* Product Category */}
          <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-1.5">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Tag size={12} className="text-accent" />
              Category
            </span>
            <span className="text-sm font-semibold text-gray-300 block truncate">
              {selectedPreset.category || 'N/A'}
            </span>
          </div>

          {/* Rating */}
          <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-1.5">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Star size={12} className="text-warning" />
              Rating
            </span>
            <div className="flex items-center gap-1">
              <span className="text-sm font-mono font-bold text-white">
                {selectedPreset.rating ? selectedPreset.rating.toFixed(1) : '0.0'}
              </span>
              <span className="text-warning text-xs flex gap-0.5 ml-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={i < Math.round(selectedPreset.rating || 0) ? "text-warning" : "text-gray-700"}>★</span>
                ))}
              </span>
            </div>
          </div>

          {/* Sentiment */}
          <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-1.5">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Info size={12} className="text-primary" />
              Sentiment
            </span>
            <span className={`text-sm font-bold ${
              selectedPreset.sentiment === 'Positive' ? 'text-success' : selectedPreset.sentiment === 'Negative' ? 'text-danger' : 'text-warning'
            }`}>
              {selectedPreset.sentiment || 'N/A'}
            </span>
          </div>

          {/* Review Length */}
          <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-1.5">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <FileText size={12} className="text-accent" />
              Review Length
            </span>
            <span className="text-sm font-semibold text-white block">
              {selectedPreset.text ? selectedPreset.text.split(/\s+/).filter(Boolean).length : 0} words
            </span>
          </div>

          {/* Writing Style */}
          <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-1.5">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Bot size={12} className="text-accent" />
              Writing Style
            </span>
            <span className="text-sm font-semibold text-accent block">
              {selectedPreset.writingStyle || 'N/A'}
            </span>
          </div>

          {/* Timeline Status */}
          <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-1.5">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Clock size={12} className="text-primary" />
              Timeline Status
            </span>
            <span className={`text-sm font-semibold block ${
              (selectedPreset.timelineStatus || 'Valid') === 'Invalid' ? 'text-danger' : 'text-success'
            }`}>
              {selectedPreset.timelineStatus || 'Valid'}
            </span>
          </div>

          {/* Rating Consistency summary */}
          <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-1.5">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck size={12} className="text-success" />
              Rating Consistency
            </span>
            <span className={`text-sm font-semibold block ${selectedPreset.ratingMismatch ? 'text-danger' : 'text-success'}`}>
              {selectedPreset.ratingMismatch ? 'Mismatch Detected' : 'Consistent'}
            </span>
          </div>
        </div>

        {/* Rating Mismatch Alert Banner */}
        {selectedPreset.ratingMismatch && (
          <div className="mt-4 p-4 bg-danger/10 border border-danger/25 rounded-2xl flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-danger/10 border border-danger/20 flex items-center justify-center shrink-0 text-danger">
              <AlertTriangle size={16} />
            </div>
            <div className="space-y-1">
              <h5 className="text-xs font-bold text-white uppercase tracking-wider">Rating-Review Mismatch Details</h5>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                {selectedPreset.ratingMismatchText || "The review rating and the textual sentiment are inconsistent. This discrepancy is commonly associated with deceptive or manipulated reviews."}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Centered Action Section */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-xl relative overflow-hidden text-center max-w-2xl mx-auto space-y-6">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent"></div>
        
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white mx-auto shadow-lg shadow-primary/20">
          <Brain size={32} />
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-extrabold text-white tracking-tight">Advanced AI Review Detection</h3>
          <p className="text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
            Perform a comprehensive AI-powered review analysis with detailed linguistic, behavioral, and fraud diagnostics.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAiDetection}
          className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-primary to-accent hover:from-primary/95 hover:to-accent/95 text-white text-sm font-bold rounded-xl shadow-lg hover:shadow-primary/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 mx-auto"
        >
          <span>🔍 Open AI Review Detection</span>
        </button>
      </div>

    </div>
  );
}
