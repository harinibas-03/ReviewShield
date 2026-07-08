import React, { useState } from 'react';
import TrustScoreGauge from '../components/TrustScoreGauge';
import { MockDataService } from '../services/MockDataService';
import { 
  CheckCircle2, AlertTriangle, AlertOctagon, HelpCircle, 
  Search, ShieldCheck, History, BarChart2, MessageSquare, 
  RefreshCw, Globe, ArrowRight, Star
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function ConsumerDashboard({ activeSubTab, reviews, onAddReview, onNavigate }) {
  // Sub-Tab state: 'checker' | 'analyzer' | 'history' | 'overview'
  const subTab = activeSubTab || 'overview';

  // Review Checker states
  const [reviewInput, setReviewInput] = useState("");
  const [analyzingText, setAnalyzingText] = useState(false);
  const [checkerResult, setCheckerResult] = useState(null);

  // Product Analyzer states
  const [productUrl, setProductUrl] = useState("");
  const [scraping, setScraping] = useState(false);
  const [analyzerResult, setAnalyzerResult] = useState(null);

  // History search/filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVerdict, setFilterVerdict] = useState("all");

  // Handler for text analysis
  const handleCheckText = (e) => {
    e.preventDefault();
    if (!reviewInput.trim()) return;

    setAnalyzingText(true);
    setCheckerResult(null);

    setTimeout(() => {
      const result = MockDataService.analyzeSingleReview(reviewInput, "Paste Paste");
      setCheckerResult(result);
      setAnalyzingText(false);
      
      // Auto-save to history list
      onAddReview({
        ...result,
        id: `RV-${Date.now().toString().slice(-4)}`,
        author: "You",
        source: "Manual Paste",
        date: new Date().toISOString().split("T")[0]
      });
    }, 1500);
  };

  // Handler for URL scraping simulation
  const handleAnalyzeUrl = (e) => {
    e.preventDefault();
    if (!productUrl.trim()) return;

    setScraping(true);
    setAnalyzerResult(null);

    setTimeout(() => {
      // Calculate realistic results
      const fakePct = Math.floor(Math.random() * 45) + 10; // 10% to 55%
      const trustScore = 100 - fakePct;
      
      setAnalyzerResult({
        title: productUrl.includes('amazon') 
          ? "Apex Wireless Headphones Pro (Amazon.in)" 
          : "Nova Premium Cotton Blend T-Shirt (Flipkart.com)",
        url: productUrl,
        trustRating: trustScore,
        fakeReviewPct: fakePct,
        totalScraped: Math.floor(Math.random() * 400) + 150,
        sentimentData: [
          { name: 'Positive', count: Math.floor(Math.random() * 60) + 20, fill: '#10B981' },
          { name: 'Neutral', count: Math.floor(Math.random() * 30) + 10, fill: '#F59E0B' },
          { name: 'Negative', count: Math.floor(Math.random() * 30) + 5, fill: '#EF4444' }
        ],
        scannedReviews: [
          { text: "Broke after 3 days of light use, terrible quality.", score: 23, verdict: "fake" },
          { text: "Best product ever bought! Highly recommended A++++", score: 18, verdict: "fake" },
          { text: "Decent battery, sounds okay. Build is a bit plastic.", score: 85, verdict: "genuine" },
          { text: "Good delivery speed and packaging, does what it says.", score: 91, verdict: "genuine" }
        ]
      });
      setScraping(false);
    }, 2000);
  };

  const getVerdictBadge = (verdict) => {
    const maps = {
      genuine: { text: "Genuine", color: "text-success bg-success/10 border-success/20", icon: CheckCircle2 },
      suspicious: { text: "Suspicious", color: "text-warning bg-warning/10 border-warning/20", icon: AlertTriangle },
      fake: { text: "Coordinated Fake", color: "text-danger bg-danger/10 border-danger/20", icon: AlertOctagon }
    };
    const c = maps[verdict] || { text: "Unknown", color: "text-gray-400 bg-gray-800 border-gray-700", icon: HelpCircle };
    const Icon = c.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${c.color}`}>
        <Icon size={12} />
        <span>{c.text}</span>
      </span>
    );
  };

  // Filtered reviews list
  const filteredReviews = reviews.filter(r => {
    const matchesSearch = r.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (r.author && r.author.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = filterVerdict === 'all' || r.verdict === filterVerdict;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">

      {/* ─── OVERVIEW DASHBOARD SUB-TAB ─── */}
      {subTab === 'overview' && (() => {
        const totalScans = reviews.length;
        const genuineCount = reviews.filter(r => r.verdict === 'genuine').length;
        const suspiciousCount = reviews.filter(r => r.verdict === 'suspicious').length;
        const fakeCount = reviews.filter(r => r.verdict === 'fake').length;
        const avgTrust = Math.round(reviews.reduce((s, r) => s + (r.trustScore || 0), 0) / (reviews.length || 1));
        const recentScans = reviews.slice(0, 4);

        return (
          <div className="space-y-6">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-primary/10 via-gray-900 to-accent/5 border border-gray-800 rounded-3xl p-6 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent"></div>
              <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-primary/5 blur-2xl"></div>
              <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-accent font-mono uppercase tracking-widest">Consumer Dashboard</span>
                  <h2 className="text-2xl font-extrabold text-white tracking-tight">Welcome back! 👋</h2>
                  <p className="text-xs text-gray-400 max-w-md">You've scanned <span className="font-bold text-white">{totalScans} reviews</span> so far. Your average trust score is <span className="font-bold" style={{ color: avgTrust >= 75 ? '#10B981' : avgTrust >= 40 ? '#F59E0B' : '#EF4444' }}>{avgTrust}%</span>.</p>
                </div>
                <button
                  onClick={() => onNavigate && onNavigate('checker')} 
                  className="px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl text-xs shadow-lg shadow-primary/20 transition-all hover:opacity-90 shrink-0 flex items-center gap-2"
                >
                  <ShieldCheck size={14} />
                  <span>Check a Review</span>
                </button>
              </div>
            </div>

            {/* KPI Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Scanned", val: totalScans, icon: BarChart2, color: "#4F46E5", sub: "Reviews analyzed" },
                { label: "Genuine Reviews", val: genuineCount, icon: CheckCircle2, color: "#10B981", sub: `${Math.round((genuineCount/totalScans)*100)||0}% of scans` },
                { label: "Suspicious Reviews", val: suspiciousCount, icon: AlertTriangle, color: "#F59E0B", sub: `${Math.round((suspiciousCount/totalScans)*100)||0}% of scans` },
                { label: "Coordinated Fakes", val: fakeCount, icon: AlertOctagon, color: "#EF4444", sub: `${Math.round((fakeCount/totalScans)*100)||0}% of scans` }
              ].map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between shadow-md" style={{ borderLeft: `3px solid ${stat.color}` }}>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{stat.label}</span>
                      <Icon size={16} style={{ color: stat.color }} />
                    </div>
                    <div className="mt-3">
                      <span className="text-3xl font-extrabold text-white font-mono">{stat.val}</span>
                      <p className="text-[10px] text-gray-500 mt-1 font-mono">{stat.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Verdict Distribution + Recent Scans */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Verdict Distribution Bar */}
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-5">
                <div className="flex items-center gap-2 border-b border-gray-800 pb-3">
                  <BarChart2 size={16} className="text-accent" />
                  <h3 className="text-sm font-bold text-white">Verdict Distribution</h3>
                </div>
                <div className="space-y-4">
                  {[
                    { label: "Genuine", count: genuineCount, color: "#10B981", bgClass: "bg-success" },
                    { label: "Suspicious", count: suspiciousCount, color: "#F59E0B", bgClass: "bg-warning" },
                    { label: "Fake", count: fakeCount, color: "#EF4444", bgClass: "bg-danger" }
                  ].map((v, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">{v.label}</span>
                        <span className="font-bold font-mono" style={{ color: v.color }}>{v.count}</span>
                      </div>
                      <div className="h-2 bg-gray-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${v.bgClass} rounded-full transition-all duration-700`}
                          style={{ width: `${Math.round((v.count / totalScans) * 100) || 0}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Average Trust Score */}
                <div className="pt-3 border-t border-gray-800">
                  <span className="text-[10px] text-gray-500 font-mono uppercase font-bold block mb-2">Average Trust Score</span>
                  <div className="flex items-center gap-3">
                    <div className="text-3xl font-extrabold font-mono" style={{ color: avgTrust >= 75 ? '#10B981' : avgTrust >= 40 ? '#F59E0B' : '#EF4444' }}>
                      {avgTrust}%
                    </div>
                    <div className="flex-1 h-2 bg-gray-950 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${avgTrust}%`,
                          backgroundColor: avgTrust >= 75 ? '#10B981' : avgTrust >= 40 ? '#F59E0B' : '#EF4444'
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Scans */}
              <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <History size={16} className="text-primary-light" />
                    <h3 className="text-sm font-bold text-white">Recent Scans</h3>
                  </div>
                  <span className="text-[10px] text-gray-500 font-mono">Last {Math.min(4, reviews.length)} scans</span>
                </div>
                <div className="space-y-3">
                  {recentScans.length > 0 ? recentScans.map((rev, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-3.5 bg-gray-950/60 rounded-2xl border border-gray-900 hover:border-gray-800 transition-all">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        rev.verdict === 'genuine' ? 'bg-success/10 text-success' :
                        rev.verdict === 'suspicious' ? 'bg-warning/10 text-warning' :
                        'bg-danger/10 text-danger'
                      }`}>
                        {rev.verdict === 'genuine' ? <CheckCircle2 size={16} /> : rev.verdict === 'suspicious' ? <AlertTriangle size={16} /> : <AlertOctagon size={16} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-300 italic truncate">"{rev.text}"</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[9px] text-gray-500 font-mono">{rev.date}</span>
                          <span className="text-[9px] font-bold text-gray-500">{rev.source}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className={`text-xs font-bold font-mono ${
                          rev.trustScore >= 75 ? 'text-success' : rev.trustScore >= 40 ? 'text-warning' : 'text-danger'
                        }`}>{rev.trustScore}%</div>
                        <span className="text-[8px] text-gray-600">trust</span>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-8 text-gray-600">
                      <ShieldCheck size={32} className="mx-auto opacity-20 mb-3" />
                      <p className="text-xs">No scans yet. Use the Review Checker to get started!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Action Tiles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: Search, title: "Check a Review", desc: "Paste any review text for instant NLP + AI analysis.", color: "text-accent", bg: "bg-accent/10 border-accent/20", page: "checker" },
                { icon: Globe, title: "Analyze a Product URL", desc: "Scan all reviews from Amazon or Flipkart product pages.", color: "text-primary-light", bg: "bg-primary/10 border-primary/20", page: "analyzer" },
                { icon: History, title: "View Scan History", desc: "Browse all your past scans with full verdict details.", color: "text-success", bg: "bg-success/10 border-success/20", page: "history" },
              ].map((card, idx) => {
                const Icon = card.icon;
                return (
                  <div key={idx} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex gap-4 hover:border-gray-700 transition-all group cursor-pointer" onClick={() => onNavigate && onNavigate(card.page)}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${card.bg}`}>
                      <Icon size={18} className={card.color} />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white group-hover:text-accent transition-colors">{card.title}</h4>
                      <p className="text-xs text-gray-400 leading-relaxed">{card.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* ─── REVIEW CHECKER SUB-TAB ─── */}
      {subTab === 'checker' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input block */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent"></div>
              
              <form onSubmit={handleCheckText} className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-white">Single Review Evaluator</h3>
                  <span className="text-[10px] text-gray-500 font-mono">NLP & LLM Explainer</span>
                </div>
                
                <textarea
                  required
                  rows={8}
                  placeholder="Paste the review text here (minimum 10 words for best accuracy)..."
                  value={reviewInput}
                  onChange={(e) => setReviewInput(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-850 rounded-2xl p-4 text-sm text-gray-300 placeholder-gray-650 focus:outline-none focus:border-primary/50 resize-none scrollbar-thin"
                />

                <div className="flex justify-between items-center pt-2">
                  <span className="text-xs text-gray-500 font-mono">
                    {reviewInput.split(/\s+/).filter(Boolean).length} words
                  </span>
                  <button
                    type="submit"
                    disabled={analyzingText || !reviewInput.trim()}
                    className="px-6 py-2.5 bg-gradient-to-r from-primary to-accent hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-primary/10 text-xs transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {analyzingText ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Running GNN/NLP Pipeline...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={14} />
                        <span>Run Authenticity Check</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Keyword Highlighter helper */}
            {checkerResult && (
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
                <h3 className="text-sm font-bold text-white mb-4">Linguistic Phrase Highlights</h3>
                <div className="p-4 bg-gray-950 rounded-2xl border border-gray-850 text-sm leading-relaxed text-gray-300">
                  {checkerResult.text.split(" ").map((word, idx) => {
                    const cleanWord = word.toLowerCase().replace(/[^a-zA-Z]/g, "");
                    const isSpam = ["amazing", "best", "perfect", "life-changing", "scam", "trash", "worst", "waste"].includes(cleanWord);
                    return (
                      <span 
                        key={idx} 
                        className={`mr-1 px-1 rounded ${
                          isSpam 
                            ? "bg-danger/20 text-danger border border-danger/10 font-medium" 
                            : ""
                        }`}
                      >
                        {word}
                      </span>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 mt-4 text-[10px] text-gray-500 font-mono">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 bg-danger/20 border border-danger/30 rounded inline-block"></span>
                    Suspicious / Hyper-Superlative Indicators
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Results Panel */}
          <div className="space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl min-h-[300px] flex flex-col justify-center items-center">
              {analyzingText ? (
                <div className="text-center py-12 flex flex-col items-center space-y-4">
                  <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                  <p className="text-sm font-medium text-white">Running Models...</p>
                  <span className="text-[10px] text-gray-500 font-mono">Verifying linguistic patterns & embeddings</span>
                </div>
              ) : checkerResult ? (
                <div className="w-full space-y-6">
                  {/* Gauge */}
                  <div className="flex flex-col items-center border-b border-gray-850 pb-5">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-4">Credibility Index</span>
                    <TrustScoreGauge score={checkerResult.trustScore} />
                    <div className="mt-3">
                      {getVerdictBadge(checkerResult.verdict)}
                    </div>
                  </div>

                  {/* Score breakdown */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Model Probability Breakdown</span>
                    <div className="space-y-2 text-xs">
                      <div>
                        <div className="flex justify-between text-gray-400 mb-1">
                          <span>AI-Generated Probability</span>
                          <span className="font-semibold text-white">{checkerResult.aiScore}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-950 rounded-full overflow-hidden">
                          <div className="h-full bg-danger rounded-full" style={{ width: `${checkerResult.aiScore}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-gray-400 mb-1">
                          <span>Human Text Probability</span>
                          <span className="font-semibold text-white">{checkerResult.humanProbability}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-950 rounded-full overflow-hidden">
                          <div className="h-full bg-success rounded-full" style={{ width: `${checkerResult.humanProbability}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Reasons list */}
                  <div className="space-y-2 border-t border-gray-850 pt-4">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Explainable AI Details</span>
                    <ul className="space-y-2">
                      {checkerResult.reasons.map((r, i) => (
                        <li key={i} className="text-xs text-gray-400 flex items-start gap-2">
                          <span className="text-accent mt-0.5">•</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 flex flex-col items-center">
                  <ShieldCheck size={48} className="opacity-15 text-primary mb-4" />
                  <h4 className="text-sm font-bold text-white">Awaiting Evaluation</h4>
                  <p className="text-xs text-gray-500 mt-2 max-w-xs leading-relaxed">
                    Paste raw review comments in the evaluator and click the check button to compute ratings.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── BROWSER STYLE ANALYZER SUB-TAB ─── */}
      {subTab === 'analyzer' && (
        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent"></div>
            
            <form onSubmit={handleAnalyzeUrl} className="space-y-4 max-w-3xl mx-auto text-center py-4">
              <h3 className="text-lg font-bold text-white tracking-tight">Flipkart & Amazon Product Analyzer</h3>
              <p className="text-xs text-gray-400 max-w-lg mx-auto">
                Paste any product listing URL from Amazon or Flipkart to retrieve overall trust evaluations and fake review percentages instantly.
              </p>

              <div className="flex flex-col sm:flex-row gap-2 mt-6">
                <input
                  type="url"
                  required
                  placeholder="Paste URL (e.g. https://www.amazon.in/dp/B08L5T... or flipkart.com/...)"
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  className="flex-1 bg-gray-950 border border-gray-850 rounded-xl px-4 py-2.5 text-sm text-gray-300 placeholder-gray-650 focus:outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  disabled={scraping || !productUrl.trim()}
                  className="px-6 py-2.5 bg-gradient-to-r from-accent to-primary hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-accent/10 text-xs transition-all flex items-center gap-2 justify-center disabled:opacity-50 shrink-0"
                >
                  {scraping ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Scraping Store Reviews...</span>
                    </>
                  ) : (
                    <>
                      <Globe size={14} />
                      <span>Analyze URL</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {scraping && (
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 text-center flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-1.5 bg-gray-950 rounded-full overflow-hidden w-64">
                <div className="h-full bg-accent animate-infinite-loading rounded-full"></div>
              </div>
              <p className="text-xs text-gray-400 font-mono">Bypassing store bot defenses & parsing review elements...</p>
            </div>
          )}

          {analyzerResult && !scraping && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
              {/* Product overview card */}
              <div className="lg:col-span-1 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-6">
                <div className="border-b border-gray-850 pb-4">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">Scraped Product Entity</span>
                  <h4 className="font-bold text-white text-base mt-1.5">{analyzerResult.title}</h4>
                  <a href={analyzerResult.url} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline flex items-center gap-1 mt-2">
                    <span>Visit original store page</span>
                    <ArrowRight size={10} />
                  </a>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-4">Overall Product Credibility</span>
                  <TrustScoreGauge score={analyzerResult.trustRating} size={150} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-center border-t border-gray-850 pt-4">
                  <div className="p-3 bg-gray-950 rounded-xl">
                    <span className="text-[10px] text-gray-500 font-mono">TOTAL REVIEWS</span>
                    <p className="text-xl font-bold text-white mt-1">{analyzerResult.totalScraped}</p>
                  </div>
                  <div className="p-3 bg-gray-950 rounded-xl">
                    <span className="text-[10px] text-gray-500 font-mono">COORDINATED FAKE</span>
                    <p className="text-xl font-bold text-danger mt-1">{analyzerResult.fakeReviewPct}%</p>
                  </div>
                </div>
              </div>

              {/* Sentiment chart */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
                  <h3 className="text-sm font-bold text-white mb-4">Sentiment Distribution Across Authentic Reviews</h3>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analyzerResult.sentimentData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
                        <XAxis type="number" stroke="#6b7280" tickLine={false} />
                        <YAxis dataKey="name" type="category" stroke="#6b7280" tickLine={false} width={80} />
                        <Tooltip 
                          contentStyle={{ background: '#111827', borderColor: '#374151' }}
                          cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                        />
                        <Bar dataKey="count" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Flagged review examples */}
                <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
                  <h3 className="text-sm font-bold text-white mb-4">Sample Flagged Suspicious Reviews</h3>
                  <div className="space-y-3">
                    {analyzerResult.scannedReviews.map((rev, idx) => (
                      <div key={idx} className="p-3.5 bg-gray-950 rounded-xl border border-gray-850 flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-gray-300 italic">"{rev.text}"</p>
                          <span className="text-[9px] text-gray-500 font-mono mt-1.5 block">VERDICT EVALUATION</span>
                        </div>
                        <div className="shrink-0 flex flex-col items-end gap-1.5">
                          <span className={`text-[10px] font-bold ${rev.verdict === 'fake' ? 'text-danger' : 'text-success'}`}>
                            {rev.score}% trust
                          </span>
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                            rev.verdict === 'fake' ? 'bg-danger/10 text-danger border border-danger/20' : 'bg-success/10 text-success border border-success/20'
                          }`}>
                            {rev.verdict}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── SCAN HISTORY SUB-TAB ─── */}
      {subTab === 'history' && (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
            <div className="relative w-full sm:w-72">
              <span className="absolute left-3.5 top-2.5 text-gray-500">
                <Search size={14} />
              </span>
              <input
                type="text"
                placeholder="Search history by content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-950 border border-gray-850 rounded-xl pl-9 pr-4 py-1.5 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-primary/50"
              />
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              {['all', 'genuine', 'suspicious', 'fake'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilterVerdict(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-all ${
                    filterVerdict === f 
                      ? "bg-primary border-primary text-white" 
                      : "bg-gray-950 border-gray-850 text-gray-400 hover:text-gray-200"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-850 bg-gray-950/40">
            <table className="w-full text-left text-xs text-gray-400 border-collapse">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-950">
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">ID</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Review Content</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Source</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Trust Rating</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">AI Score</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Verdict</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Scan Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredReviews.length > 0 ? (
                  filteredReviews.map((rev) => (
                    <tr key={rev.id} className="border-b border-gray-900 hover:bg-gray-900/30 transition-colors">
                      <td className="p-4 font-mono font-bold text-accent">{rev.id}</td>
                      <td className="p-4 max-w-sm truncate text-gray-300 italic">"{rev.text}"</td>
                      <td className="p-4 font-semibold">{rev.source}</td>
                      <td className="p-4 font-semibold text-white">{rev.trustScore}%</td>
                      <td className="p-4 font-semibold text-danger">{rev.aiScore}%</td>
                      <td className="p-4">{getVerdictBadge(rev.verdict)}</td>
                      <td className="p-4 text-gray-500 font-mono">{rev.date}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-600 font-medium">
                      No matching scanned reviews found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
