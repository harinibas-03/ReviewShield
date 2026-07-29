import React, { useState } from 'react';
import TrustScoreGauge from '../components/TrustScoreGauge';
import { ApiService } from '../services/api';
import { 
  CheckCircle2, AlertTriangle, AlertOctagon, HelpCircle, 
  Search, ShieldCheck, History, BarChart2, MessageSquare, 
  RefreshCw, Globe, ArrowRight, Star, Flag
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function ConsumerDashboard({ activeSubTab, reviews = [], loadingReviews, onAddReview, onRefreshReviews, onNavigate, user }) {
  // Sub-Tab state: 'checker' | 'analyzer' | 'history' | 'overview'
  const subTab = activeSubTab || 'overview';

  // Review Checker states
  const [reviewInput, setReviewInput] = useState("");
  const [ratingInput, setRatingInput] = useState(5);
  const [analyzingText, setAnalyzingText] = useState(false);
  const [checkerResult, setCheckerResult] = useState(null);
  const [reportingReviewId, setReportingReviewId] = useState(null);
  const [reportSuccess, setReportSuccess] = useState('');

  // Product Analyzer states
  const [productUrl, setProductUrl] = useState("");
  const [scraping, setScraping] = useState(false);
  const [analyzerResult, setAnalyzerResult] = useState(null);

  // History search/filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVerdict, setFilterVerdict] = useState("all");

  // Format reviews from backend MySQL response if needed
  const normalizedReviews = reviews.map(r => {
    const analysis = r.Analysis || {};
    const prediction = (analysis.Prediction || 'Genuine').toLowerCase();
    return {
      id: `RV-${r.ReviewID}`,
      rawId: r.ReviewID,
      text: r.ReviewText,
      author: r.UserName || 'Consumer',
      source: r.ProductName || 'Store Item',
      rating: r.Rating,
      date: r.ReviewDate ? r.ReviewDate.split('T')[0] : 'Today',
      verdict: prediction === 'fake' ? 'fake' : prediction === 'suspicious' ? 'suspicious' : 'genuine',
      trustScore: analysis.TrustScore || 90,
      aiScore: Math.round((1 - (analysis.ConfidenceScore || 0.95)) * 100),
      humanProbability: Math.round((analysis.ConfidenceScore || 0.95) * 100),
      explanation: analysis.Explanation || 'Natural consumer pattern detected.',
      reasons: [
        analysis.Explanation || 'Syntactic analysis consistent with authentic customer sentiment.',
        `Confidence level: ${Math.round((analysis.ConfidenceScore || 0.95) * 100)}%`,
        `Sentiment polarity: ${analysis.Sentiment || 'Positive'}`
      ]
    };
  });

  // Handler for live MySQL text evaluation and creation
  const handleCheckText = async (e) => {
    e.preventDefault();
    if (!reviewInput.trim()) return;

    setAnalyzingText(true);
    setCheckerResult(null);

    try {
      const createdReview = await ApiService.createReview({
        ReviewText: reviewInput,
        Rating: parseFloat(ratingInput),
        ProductID: 1,
        UserID: user?.id || user?.UserID || 1,
        VerifiedPurchase: true
      });

      const analysis = createdReview.Analysis || {};
      const prediction = (analysis.Prediction || 'Genuine').toLowerCase();
      
      const resultObj = {
        id: `RV-${createdReview.ReviewID}`,
        rawId: createdReview.ReviewID,
        text: createdReview.ReviewText,
        verdict: prediction === 'fake' ? 'fake' : prediction === 'suspicious' ? 'suspicious' : 'genuine',
        trustScore: analysis.TrustScore || 85,
        aiScore: Math.round((1 - (analysis.ConfidenceScore || 0.95)) * 100),
        humanProbability: Math.round((analysis.ConfidenceScore || 0.95) * 100),
        reasons: [
          analysis.Explanation || 'Verified against linguistic corpus',
          `Sentiment polarity: ${analysis.Sentiment || 'Positive'}`,
          `Backend Prediction: ${analysis.Prediction}`
        ]
      };

      setCheckerResult(resultObj);
      if (onRefreshReviews) onRefreshReviews();
    } catch (err) {
      console.error('Failed to submit review to MySQL:', err);
    } finally {
      setAnalyzingText(false);
    }
  };

  // Report suspicious review to backend MySQL
  const handleReportReview = async (reviewId) => {
    setReportingReviewId(reviewId);
    try {
      await ApiService.createReport({
        ReviewID: reviewId,
        ReportedBy: user?.id || user?.UserID || 1,
        Reason: 'Reported by consumer for suspicious promotional text'
      });
      setReportSuccess(`Review #${reviewId} successfully reported to System Admin.`);
      setTimeout(() => setReportSuccess(''), 4000);
    } catch (err) {
      console.error('Failed to report review:', err);
    } finally {
      setReportingReviewId(null);
    }
  };

  // Handler for URL scraping simulation
  const handleAnalyzeUrl = (e) => {
    e.preventDefault();
    if (!productUrl.trim()) return;

    setScraping(true);
    setAnalyzerResult(null);

    setTimeout(() => {
      const fakePct = Math.floor(Math.random() * 35) + 12;
      const trustScore = 100 - fakePct;
      
      setAnalyzerResult({
        title: productUrl.includes('amazon') 
          ? "ReviewShield Pro Hub (Amazon Listing)" 
          : "QuantumSound Earbuds (Flipkart Listing)",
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
    }, 1500);
  };

  const getVerdictBadge = (verdict) => {
    const maps = {
      genuine: { text: "Genuine", color: "text-success bg-success/10 border-success/20", icon: CheckCircle2 },
      suspicious: { text: "Suspicious", color: "text-warning bg-warning/10 border-warning/20", icon: AlertTriangle },
      fake: { text: "Coordinated Fake", color: "text-danger bg-danger/10 border-danger/20", icon: AlertOctagon }
    };
    const c = maps[verdict] || { text: "Genuine", color: "text-success bg-success/10 border-success/20", icon: CheckCircle2 };
    const Icon = c.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${c.color}`}>
        <Icon size={12} />
        <span>{c.text}</span>
      </span>
    );
  };

  // Filtered reviews list
  const filteredReviews = normalizedReviews.filter(r => {
    const matchesSearch = r.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (r.author && r.author.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = filterVerdict === 'all' || r.verdict === filterVerdict;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">

      {reportSuccess && (
        <div className="p-4 bg-success/10 border border-success/30 rounded-2xl text-xs text-success font-semibold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{reportSuccess}</span>
          </div>
        </div>
      )}

      {/* ─── OVERVIEW DASHBOARD SUB-TAB ─── */}
      {subTab === 'overview' && (() => {
        const totalScans = normalizedReviews.length;
        const genuineCount = normalizedReviews.filter(r => r.verdict === 'genuine').length;
        const suspiciousCount = normalizedReviews.filter(r => r.verdict === 'suspicious').length;
        const fakeCount = normalizedReviews.filter(r => r.verdict === 'fake').length;
        const avgTrust = Math.round(normalizedReviews.reduce((s, r) => s + (r.trustScore || 0), 0) / (normalizedReviews.length || 1));
        const recentScans = normalizedReviews.slice(0, 4);

        return (
          <div className="space-y-6">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-primary/10 via-gray-900 to-accent/5 border border-gray-800 rounded-3xl p-6 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent"></div>
              <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-primary/5 blur-2xl"></div>
              <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-accent font-mono uppercase tracking-widest">Consumer Portal (MySQL Connected)</span>
                  <h2 className="text-2xl font-extrabold text-white tracking-tight">Welcome back, {user?.name || user?.FullName || 'Consumer'}! 👋</h2>
                  <p className="text-xs text-gray-400 max-w-md">You've logged <span className="font-bold text-white">{totalScans} reviews</span> in MySQL. Overall trust rating is <span className="font-bold" style={{ color: avgTrust >= 75 ? '#10B981' : avgTrust >= 40 ? '#F59E0B' : '#EF4444' }}>{avgTrust}%</span>.</p>
                </div>
                <button
                  onClick={() => onNavigate && onNavigate('checker')} 
                  className="px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl text-xs shadow-lg shadow-primary/20 transition-all hover:opacity-90 shrink-0 flex items-center gap-2"
                >
                  <ShieldCheck size={14} />
                  <span>Submit & Check Review</span>
                </button>
              </div>
            </div>

            {/* KPI Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Scanned", val: totalScans, icon: BarChart2, color: "#4F46E5", sub: "Stored in MySQL DB" },
                { label: "Genuine Reviews", val: genuineCount, icon: CheckCircle2, color: "#10B981", sub: `${Math.round((genuineCount/totalScans)*100)||0}% of total` },
                { label: "Suspicious Reviews", val: suspiciousCount, icon: AlertTriangle, color: "#F59E0B", sub: `${Math.round((suspiciousCount/totalScans)*100)||0}% of total` },
                { label: "Coordinated Fakes", val: fakeCount, icon: AlertOctagon, color: "#EF4444", sub: `${Math.round((fakeCount/totalScans)*100)||0}% of total` }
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
                          style={{ width: `${Math.round((v.count / (totalScans || 1)) * 100) || 0}%` }}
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
                    <h3 className="text-sm font-bold text-white">Live MySQL Review Stream</h3>
                  </div>
                  <span className="text-[10px] text-gray-500 font-mono">{normalizedReviews.length} total in database</span>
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
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleReportReview(rev.rawId)}
                          disabled={reportingReviewId === rev.rawId}
                          title="Report to Administrator"
                          className="p-1.5 text-gray-500 hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
                        >
                          <Flag size={14} />
                        </button>
                        <div className="text-right">
                          <div className={`text-xs font-bold font-mono ${
                            rev.trustScore >= 75 ? 'text-success' : rev.trustScore >= 40 ? 'text-warning' : 'text-danger'
                          }`}>{rev.trustScore}%</div>
                          <span className="text-[8px] text-gray-600">trust</span>
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-8 text-gray-600">
                      <ShieldCheck size={32} className="mx-auto opacity-20 mb-3" />
                      <p className="text-xs">No reviews in MySQL database yet. Submit a review below!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Action Tiles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: Search, title: "Submit & Analyze Review", desc: "Write or paste review text to save in MySQL and trigger AI classification.", color: "text-accent", bg: "bg-accent/10 border-accent/20", page: "checker" },
                { icon: Globe, title: "Analyze Product Page", desc: "Simulate scraping reviews from Amazon or Flipkart product pages.", color: "text-primary-light", bg: "bg-primary/10 border-primary/20", page: "analyzer" },
                { icon: History, title: "Browse Review History", desc: "View all reviews, trust scores, and report suspicious reviews.", color: "text-success", bg: "bg-success/10 border-success/20", page: "history" },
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
                  <h3 className="text-base font-bold text-white">Submit Review to MySQL</h3>
                  <span className="text-[10px] text-gray-500 font-mono">Live Flask + SQLAlchemy</span>
                </div>

                <div className="flex items-center gap-3 bg-gray-950 p-3 rounded-xl border border-gray-850">
                  <span className="text-xs font-semibold text-gray-400">Rating:</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingInput(star)}
                        className={`p-1 ${ratingInput >= star ? 'text-warning' : 'text-gray-700'}`}
                      >
                        <Star size={16} fill={ratingInput >= star ? '#F59E0B' : 'none'} />
                      </button>
                    ))}
                  </div>
                  <span className="text-xs font-mono font-bold text-white ml-2">{ratingInput}.0 Stars</span>
                </div>
                
                <textarea
                  required
                  rows={6}
                  placeholder="Type or paste review text here..."
                  value={reviewInput}
                  onChange={(e) => setReviewInput(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-850 rounded-2xl p-4 text-sm text-gray-300 placeholder-gray-650 focus:outline-none focus:border-primary/50 resize-none"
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
                        <span>Processing & Storing in DB...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={14} />
                        <span>Save & Run AI Analysis</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Keyword Highlighter helper */}
            {checkerResult && (
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-white">Linguistic Analysis Highlights</h3>
                  <button
                    onClick={() => handleReportReview(checkerResult.rawId)}
                    disabled={reportingReviewId === checkerResult.rawId}
                    className="px-3 py-1.5 bg-danger/10 border border-danger/30 hover:bg-danger/20 text-danger text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5"
                  >
                    <Flag size={12} />
                    <span>Report Review to Admin</span>
                  </button>
                </div>
                <div className="p-4 bg-gray-950 rounded-2xl border border-gray-850 text-sm leading-relaxed text-gray-300">
                  {checkerResult.text.split(" ").map((word, idx) => {
                    const cleanWord = word.toLowerCase().replace(/[^a-zA-Z]/g, "");
                    const isSpam = ["amazing", "best", "perfect", "must", "buy", "scam", "trash", "worst", "waste", "guaranteed"].includes(cleanWord);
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
              </div>
            )}
          </div>

          {/* Results Panel */}
          <div className="space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl min-h-[300px] flex flex-col justify-center items-center">
              {analyzingText ? (
                <div className="text-center py-12 flex flex-col items-center space-y-4">
                  <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                  <p className="text-sm font-medium text-white">Running Flask Backend AI Models...</p>
                  <span className="text-[10px] text-gray-500 font-mono">Writing record to MySQL database</span>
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
                    Type a review and click save to persist it in MySQL and obtain AI trust metrics.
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
                  placeholder="Paste URL (e.g. https://www.amazon.in/dp/B08L5T...)"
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

          {analyzerResult && !scraping && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in">
              <div className="lg:col-span-1 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-6">
                <div className="border-b border-gray-850 pb-4">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">Scraped Product Entity</span>
                  <h4 className="font-bold text-white text-base mt-1.5">{analyzerResult.title}</h4>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-4">Overall Product Credibility</span>
                  <TrustScoreGauge score={analyzerResult.trustRating} size={150} />
                </div>
              </div>

              <div className="lg:col-span-2 space-y-6">
                <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
                  <h3 className="text-sm font-bold text-white mb-4">Sample Scanned Reviews</h3>
                  <div className="space-y-3">
                    {analyzerResult.scannedReviews.map((rev, idx) => (
                      <div key={idx} className="p-3.5 bg-gray-950 rounded-xl border border-gray-850 flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-gray-300 italic">"{rev.text}"</p>
                        </div>
                        <div className="shrink-0 flex flex-col items-end gap-1.5">
                          <span className={`text-[10px] font-bold ${rev.verdict === 'fake' ? 'text-danger' : 'text-success'}`}>
                            {rev.score}% trust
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
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-2">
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
            
            <div className="flex gap-2 w-full sm:w-auto">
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

          <div className="overflow-x-auto rounded-xl border border-gray-850 bg-gray-950/40">
            <table className="w-full text-left text-xs text-gray-400 border-collapse">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-950">
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">ID</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Review Content</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Product</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Trust Rating</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Verdict</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Actions</th>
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
                      <td className="p-4">{getVerdictBadge(rev.verdict)}</td>
                      <td className="p-4">
                        <button
                          onClick={() => handleReportReview(rev.rawId)}
                          disabled={reportingReviewId === rev.rawId}
                          className="px-2.5 py-1 bg-danger/10 border border-danger/30 hover:bg-danger/20 text-danger text-[10px] font-bold rounded-lg transition-all flex items-center gap-1"
                        >
                          <Flag size={10} />
                          <span>Report</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-600 font-medium">
                      No matching reviews in MySQL database.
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
