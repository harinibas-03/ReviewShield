import React, { useState } from 'react';
import TrustScoreGauge from '../components/TrustScoreGauge';
import { ApiService } from '../services/api';
import { 
  CheckCircle2, AlertTriangle, AlertOctagon, HelpCircle, 
  Search, ShieldCheck, History, BarChart2, MessageSquare, 
  RefreshCw, Globe, ArrowRight, Star, Flag, Package, Zap,
  ExternalLink, Users, Award, TrendingUp, Bot, Brain, AlertCircle,
  Tag, Cpu, Info, ShieldAlert, BookOpen
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function ConsumerDashboard({ activeSubTab, reviews = [], loadingReviews, onAddReview, onRefreshReviews, onNavigate, user, setLatestAnalysisResult }) {
  // Sub-Tab state: 'checker' | 'analyzer' | 'history' | 'overview'
  const subTab = activeSubTab || 'overview';

  // Review Checker states
  const [productNameInput, setProductNameInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("Electronics");
  const [reviewInput, setReviewInput] = useState("");
  const [ratingInput, setRatingInput] = useState(5);
  const [analyzingText, setAnalyzingText] = useState(false);
  const [checkerResult, setCheckerResult] = useState(null);
  const [reportingReviewId, setReportingReviewId] = useState(null);
  const [reportSuccess, setReportSuccess] = useState('');
  const [showConfirmReport, setShowConfirmReport] = useState(false);

  // Product Analyzer states
  const [productUrl, setProductUrl] = useState("");
  const [scraping, setScraping] = useState(false);
  const [analyzerResult, setAnalyzerResult] = useState(null);
  const [analyzerError, setAnalyzerError] = useState(null);
  const [loadingStep, setLoadingStep] = useState(0); // 0=idle, 1=extracting, 2=fetching, 3=analyzing
  const [reviewPage, setReviewPage] = useState(0);
  const REVIEWS_PER_PAGE = 10;

  // History search/filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVerdict, setFilterVerdict] = useState("all");

  // Format reviews from backend MySQL response if needed
  const normalizedReviews = reviews.map(r => {
    const analysis = r.Analysis || {};
    const prediction = (analysis.Prediction || 'Genuine').toLowerCase();
    const rawExpl = analysis.Explanation || '';
    let ratingMismatch = false;
    let ratingMismatchText = '';
    let cleanExpl = rawExpl;
    
    if (rawExpl.startsWith('[MISMATCH_DETECTED|')) {
      ratingMismatch = true;
      const endIdx = rawExpl.indexOf(']');
      if (endIdx !== -1) {
        ratingMismatchText = rawExpl.substring('[MISMATCH_DETECTED|'.length, endIdx);
        cleanExpl = rawExpl.substring(endIdx + 1).trim();
      }
    } else if (rawExpl.startsWith('[MISMATCH_CLEAN]')) {
      const endIdx = rawExpl.indexOf(']');
      if (endIdx !== -1) {
        cleanExpl = rawExpl.substring(endIdx + 1).trim();
      }
    }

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
      explanation: cleanExpl,
      ratingMismatch: ratingMismatch,
      ratingMismatchText: ratingMismatchText,
      reasons: [
        cleanExpl || 'Syntactic analysis consistent with authentic customer sentiment.',
        `Confidence level: ${Math.round((analysis.ConfidenceScore || 0.95) * 100)}%`,
        `Sentiment polarity: ${analysis.Sentiment || 'Positive'}`,
        ratingMismatch 
          ? `Rating Consistency: Rating-Review Mismatch Detected (${ratingMismatchText})` 
          : `Rating Consistency: Rating matches review sentiment`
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
      
      const rawExpl = analysis.Explanation || '';
      let ratingMismatch = false;
      let ratingMismatchText = '';
      let cleanExpl = rawExpl;
      
      if (rawExpl.startsWith('[MISMATCH_DETECTED|')) {
        ratingMismatch = true;
        const endIdx = rawExpl.indexOf(']');
        if (endIdx !== -1) {
          ratingMismatchText = rawExpl.substring('[MISMATCH_DETECTED|'.length, endIdx);
          cleanExpl = rawExpl.substring(endIdx + 1).trim();
        }
      } else if (rawExpl.startsWith('[MISMATCH_CLEAN]')) {
        const endIdx = rawExpl.indexOf(']');
        if (endIdx !== -1) {
          cleanExpl = rawExpl.substring(endIdx + 1).trim();
        }
      }

      const resultObj = {
        id: `RV-${createdReview.ReviewID}`,
        rawId: createdReview.ReviewID,
        text: createdReview.ReviewText,
        verdict: prediction === 'fake' ? 'fake' : prediction === 'suspicious' ? 'suspicious' : 'genuine',
        trustScore: analysis.TrustScore || 85,
        aiScore: Math.round((1 - (analysis.ConfidenceScore || 0.95)) * 100),
        humanProbability: Math.round((analysis.ConfidenceScore || 0.95) * 100),
        sentiment: analysis.Sentiment || null,
        timelineStatus: createdReview.TimelineStatus || null,
        duplicateRisk: analysis.DuplicateRisk,
        promotionalScore: analysis.PromotionalScore,
        aiProbability: analysis.AIProbability,
        burstScore: analysis.BurstScore,
        languageQuality: analysis.LanguageQuality,
        readability: analysis.Readability,
        category: createdReview.Category || categoryInput,
        productName: productNameInput || createdReview.ProductName || 'Store Item',
        rating: parseFloat(ratingInput),
        ratingMismatch: ratingMismatch,
        ratingMismatchText: ratingMismatchText,
        explanation: cleanExpl,
        reasons: [
          cleanExpl || 'Verified against linguistic corpus',
          `Sentiment polarity: ${analysis.Sentiment || 'Positive'}`,
          `Backend Prediction: ${analysis.Prediction}`,
          ratingMismatch 
            ? `Rating Consistency: Rating-Review Mismatch Detected (${ratingMismatchText})` 
            : `Rating Consistency: Rating matches review sentiment`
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
      setReportSuccess("Review reported successfully.");
      setTimeout(() => setReportSuccess(''), 4000);
    } catch (err) {
      console.error('Failed to report review:', err);
    } finally {
      setReportingReviewId(null);
    }
  };

  // Handler for real API-driven product analysis
  const handleAnalyzeUrl = async (e) => {
    e.preventDefault();
    const url = productUrl.trim();
    if (!url) return;

    // Immediately clear all previous results so the UI feels fully dynamic
    setScraping(true);
    setAnalyzerResult(null);
    setAnalyzerError(null);
    setReviewPage(0);

    // Multi-step loading simulation aligned with actual API call
    setLoadingStep(1);
    await new Promise(r => setTimeout(r, 600));
    setLoadingStep(2);
    await new Promise(r => setTimeout(r, 700));
    setLoadingStep(3);

    try {
      const data = await ApiService.analyzeProductUrl(url);
      // Validate that the response contains meaningful data
      if (!data || !data.product) {
        throw new Error('No product data returned for this URL.');
      }
      setAnalyzerResult(data);
    } catch (err) {
      const msg = err.message || 'Failed to analyze URL';
      if (msg.includes('Unsupported')) {
        setAnalyzerError('Unsupported platform. Please paste a URL from Amazon, Flipkart, Meesho, Myntra, or Snapdeal.');
      } else if (msg.includes('Invalid URL')) {
        setAnalyzerError('Invalid URL format. Make sure the URL starts with https:// and points to a product page.');
      } else if (msg.includes('NetworkError') || msg.includes('Failed to fetch')) {
        setAnalyzerError('Cannot reach the backend server. Please ensure the Flask server is running on port 5000.');
      } else if (msg.includes('No product data')) {
        setAnalyzerError('Could not retrieve product information for this URL. Please try a different product link.');
      } else {
        setAnalyzerError(msg);
      }
    } finally {
      setScraping(false);
      setLoadingStep(0);
    }
  };

  const getPlatformConfig = (platform) => {
    const configs = {
      amazon: { label: 'Amazon', color: '#FF9900', bg: 'bg-orange-500/10 border-orange-500/30', text: 'text-orange-400' },
      flipkart: { label: 'Flipkart', color: '#2874F0', bg: 'bg-blue-500/10 border-blue-500/30', text: 'text-blue-400' },
      meesho: { label: 'Meesho', color: '#F43F5E', bg: 'bg-rose-500/10 border-rose-500/30', text: 'text-rose-400' },
      myntra: { label: 'Myntra', color: '#FF3F6C', bg: 'bg-pink-500/10 border-pink-500/30', text: 'text-pink-400' },
      snapdeal: { label: 'Snapdeal', color: '#E40046', bg: 'bg-red-500/10 border-red-500/30', text: 'text-red-400' },
    };
    return configs[platform] || { label: platform || 'Unknown', color: '#6B7280', bg: 'bg-gray-500/10 border-gray-500/30', text: 'text-gray-400' };
  };

  const getScoreColor = (score, invert = false) => {
    const val = invert ? 100 - score : score;
    if (val >= 70) return 'text-success';
    if (val >= 40) return 'text-warning';
    return 'text-danger';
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
          {/* Input block (2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent"></div>
              
              <form onSubmit={handleCheckText} className="space-y-4">
                <div className="flex justify-between items-center pb-1">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Search size={18} className="text-accent" />
                    <span>Review Authenticity Checker</span>
                  </h3>
                  <span className="text-[10px] text-accent font-mono px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/20">
                    ML Integration Ready
                  </span>
                </div>

                {/* Product Name & Category Input Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                      <Package size={14} className="text-accent" />
                      <span>Product Name</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Wireless Noise-Canceling Headphones"
                      value={productNameInput}
                      onChange={(e) => setProductNameInput(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-850 rounded-xl px-4 py-2.5 text-sm text-gray-300 placeholder-gray-650 focus:outline-none focus:border-primary/50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                      <Tag size={14} className="text-accent" />
                      <span>Product Category</span>
                    </label>
                    <select
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-850 rounded-xl px-4 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-primary/50 cursor-pointer"
                    >
                      <option value="Electronics">Electronics &amp; Gadgets</option>
                      <option value="Fashion">Fashion &amp; Apparel</option>
                      <option value="Health & Beauty">Health &amp; Beauty</option>
                      <option value="Home & Kitchen">Home &amp; Kitchen</option>
                      <option value="Fitness">Fitness &amp; Sports</option>
                      <option value="Books">Books &amp; Media</option>
                      <option value="Other">Other Category</option>
                    </select>
                  </div>
                </div>

                {/* Rating Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                    <Star size={14} className="text-warning" />
                    <span>Product Rating</span>
                  </label>
                  <div className="flex items-center gap-3 bg-gray-950 p-3 rounded-xl border border-gray-850">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRatingInput(star)}
                          className={`p-1 transition-all ${ratingInput >= star ? 'text-warning scale-110' : 'text-gray-700'}`}
                        >
                          <Star size={18} fill={ratingInput >= star ? '#F59E0B' : 'none'} />
                        </button>
                      ))}
                    </div>
                    <span className="text-xs font-mono font-bold text-white ml-2">{ratingInput}.0 Stars</span>
                  </div>
                </div>
                
                {/* Review Text Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                    <MessageSquare size={14} className="text-accent" />
                    <span>Review Text</span>
                  </label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Type or paste review text here to analyze linguistic authenticity..."
                    value={reviewInput}
                    onChange={(e) => setReviewInput(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-850 rounded-2xl p-4 text-sm text-gray-300 placeholder-gray-650 focus:outline-none focus:border-primary/50 resize-none"
                  />
                </div>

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
                        <span>Processing &amp; Running AI Analysis...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={14} />
                        <span>Save &amp; Run AI Analysis</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Redesigned Linguistic Analysis Section */}
            {checkerResult && (
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
                <div className="flex justify-between items-center border-b border-gray-850 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Brain size={16} className="text-accent" />
                    <span>Linguistic Analysis Section</span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Review Preview */}
                  <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-2 col-span-1 md:col-span-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <MessageSquare size={14} className="text-accent" />
                      <span>Review Preview</span>
                    </div>
                    <div className="text-sm text-gray-300 leading-relaxed p-1.5 bg-gray-900/40 rounded-lg">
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

                  {/* Language Quality */}
                  <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <Award size={14} className="text-primary" />
                      <span>Language Quality</span>
                    </div>
                    <span className="text-sm font-semibold text-white block">
                      {checkerResult.languageQuality !== undefined && checkerResult.languageQuality !== null ? checkerResult.languageQuality : (
                        <span className="text-gray-650 italic text-xs">Awaiting backend data</span>
                      )}
                    </span>
                  </div>

                  {/* Sentiment */}
                  <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <TrendingUp size={14} className="text-success" />
                      <span>Sentiment</span>
                    </div>
                    <span className="text-sm font-semibold text-white block">
                      {checkerResult.sentiment || (
                        <span className="text-gray-650 italic text-xs">Awaiting backend data</span>
                      )}
                    </span>
                  </div>

                  {/* Writing Style */}
                  <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <Bot size={14} className="text-accent" />
                      <span>Writing Style</span>
                    </div>
                    <span className="text-sm font-semibold text-white block">
                      {checkerResult.verdict ? (
                        checkerResult.verdict === 'genuine' ? 'Natural' : checkerResult.verdict === 'suspicious' ? 'Promotional' : 'Robotic'
                      ) : (
                        <span className="text-gray-650 italic text-xs">Awaiting backend data</span>
                      )}
                    </span>
                  </div>

                  {/* Readability */}
                  <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <BookOpen size={14} className="text-warning" />
                      <span>Readability</span>
                    </div>
                    <span className="text-sm font-semibold text-white block">
                      {checkerResult.readability !== undefined && checkerResult.readability !== null ? checkerResult.readability : (
                        <span className="text-gray-650 italic text-xs">Awaiting backend data</span>
                      )}
                    </span>
                  </div>

                  {/* Key Observations */}
                  <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-2 col-span-1 md:col-span-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <Info size={14} className="text-accent" />
                      <span>Key Observations</span>
                    </div>
                    <ul className="space-y-1.5">
                      {checkerResult.reasons && checkerResult.reasons.length > 0 ? (
                        checkerResult.reasons.map((reason, idx) => (
                          <li key={idx} className="text-xs text-gray-400 flex items-start gap-2">
                            <span className="text-accent mt-0.5">•</span>
                            <span>{reason}</span>
                          </li>
                        ))
                      ) : (
                        <li className="text-xs text-gray-500 italic">No observations available.</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Results Panel / Redesigned AI Analysis Results (1 Column) */}
          <div className="space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-5">
              <div className="flex justify-between items-center border-b border-gray-850 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Cpu size={16} className="text-accent" />
                  <span>AI Analysis Results</span>
                </h3>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                  checkerResult
                    ? "bg-success/15 text-success border-success/30"
                    : "bg-gray-800 text-gray-400 border-gray-700"
                }`}>
                  {checkerResult ? "Evaluated" : "ML Standby"}
                </span>
              </div>

              {analyzingText ? (
                <div className="text-center py-12 flex flex-col items-center space-y-4">
                  <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                  <p className="text-sm font-medium text-white">Running Flask Backend AI Models...</p>
                  <span className="text-[10px] text-gray-500 font-mono">Extracting features &amp; storing in DB</span>
                </div>
              ) : checkerResult ? (
                /* Evaluated Results View */
                <div className="w-full space-y-5">
                  {/* Gauge */}
                  <div className="flex flex-col items-center border-b border-gray-850 pb-4">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">Review Authenticity Score</span>
                    <TrustScoreGauge score={checkerResult.trustScore} />
                  </div>

                  {/* Verdict, Confidence, Risk Level Details */}
                  <div className="space-y-3 pb-4 border-b border-gray-850">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400">Verdict</span>
                      <div>{getVerdictBadge(checkerResult.verdict)}</div>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400">Confidence</span>
                      <span className="font-mono font-bold text-white">
                        {checkerResult.humanProbability}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400">Risk Level</span>
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                        checkerResult.verdict === 'fake'
                          ? 'bg-danger/15 text-danger border-danger/30'
                          : checkerResult.verdict === 'suspicious'
                          ? 'bg-warning/15 text-warning border-warning/30'
                          : 'bg-success/15 text-success border-success/30'
                      }`}>
                        {checkerResult.verdict === 'fake' ? 'High Risk' : checkerResult.verdict === 'suspicious' ? 'Moderate Risk' : 'Low Risk'}
                      </span>
                    </div>
                  </div>

                  {/* Fraud Indicators */}
                  {checkerResult && (
                    checkerResult.duplicateRisk !== undefined ||
                    checkerResult.promotionalScore !== undefined ||
                    checkerResult.aiProbability !== undefined ||
                    checkerResult.burstScore !== undefined
                  ) && (
                    <div className="space-y-3 pb-4 border-b border-gray-850">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Fraud Indicators</span>
                      <div className="space-y-2.5">
                        {/* Duplicate Risk */}
                        {checkerResult.duplicateRisk !== undefined && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-gray-400">Duplicate Risk</span>
                              <span className="font-mono text-white">{Math.round(checkerResult.duplicateRisk * 100)}%</span>
                            </div>
                            <div className="w-full bg-gray-950 rounded-full h-1.5 overflow-hidden border border-gray-850">
                              <div className="bg-primary h-full transition-all duration-300" style={{ width: `${checkerResult.duplicateRisk * 100}%` }}></div>
                            </div>
                          </div>
                        )}

                        {/* Promotional Score */}
                        {checkerResult.promotionalScore !== undefined && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-gray-400">Promotional Score</span>
                              <span className="font-mono text-white">{Math.round(checkerResult.promotionalScore * 100)}%</span>
                            </div>
                            <div className="w-full bg-gray-950 rounded-full h-1.5 overflow-hidden border border-gray-850">
                              <div className="bg-warning h-full transition-all duration-300" style={{ width: `${checkerResult.promotionalScore * 100}%` }}></div>
                            </div>
                          </div>
                        )}

                        {/* AI Probability */}
                        {checkerResult.aiProbability !== undefined && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-gray-400">AI Probability</span>
                              <span className="font-mono text-white">{Math.round(checkerResult.aiProbability * 100)}%</span>
                            </div>
                            <div className="w-full bg-gray-950 rounded-full h-1.5 overflow-hidden border border-gray-850">
                              <div className="bg-accent h-full transition-all duration-300" style={{ width: `${checkerResult.aiProbability * 100}%` }}></div>
                            </div>
                          </div>
                        )}

                        {/* Burst Score */}
                        {checkerResult.burstScore !== undefined && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-gray-400">Burst Score</span>
                              <span className="font-mono text-white">{Math.round(checkerResult.burstScore * 100)}%</span>
                            </div>
                            <div className="w-full bg-gray-950 rounded-full h-1.5 overflow-hidden border border-gray-850">
                              <div className="bg-danger h-full transition-all duration-300" style={{ width: `${checkerResult.burstScore * 100}%` }}></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Conditional navigation button to Explainable AI */}
                  {checkerResult && (checkerResult.verdict === 'fake' || checkerResult.verdict === 'suspicious') && (
                    <div className="space-y-2 mt-4 pt-4 border-t border-gray-850">
                      <p className="text-[11px] text-warning/80 leading-relaxed font-medium">
                        This review contains suspicious patterns. View the detailed AI explanation to understand why it was flagged.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (setLatestAnalysisResult) {
                            setLatestAnalysisResult(checkerResult);
                          }
                          onNavigate('explainable');
                        }}
                        className="w-full py-3 bg-warning/10 border border-warning/30 hover:bg-warning/20 text-warning text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <span>🔍 View Explainable AI Analysis</span>
                      </button>
                    </div>
                  )}

                  {/* Report Button */}
                  <button
                    type="button"
                    onClick={() => setShowConfirmReport(true)}
                    disabled={reportingReviewId === checkerResult.rawId}
                    className="w-full py-3 bg-danger/10 border border-danger/30 hover:bg-danger/20 text-danger text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    <Flag size={14} />
                    <span>Report Review to Admin</span>
                  </button>
                </div>
              ) : (
                /* Placeholder Cards Before Submission */
                <div className="w-full space-y-4">
                  {/* Verdict Placeholder */}
                  <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Verdict</span>
                      <span className="text-[10px] font-mono text-gray-600">Pending</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-gray-700 animate-pulse"></span>
                      <span className="text-sm font-semibold text-gray-400">Awaiting Analysis</span>
                    </div>
                  </div>

                  {/* Confidence Placeholder */}
                  <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Confidence Score</span>
                      <span className="text-xs font-mono font-bold text-gray-500">--%</span>
                    </div>
                    <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden border border-gray-800">
                      <div className="bg-gray-800 h-full w-0 transition-all duration-300"></div>
                    </div>
                    <span className="text-[10px] text-gray-600 block">Probability score calculated by classifier</span>
                  </div>

                  {/* Risk Level Placeholder */}
                  <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Risk Level</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-900 border border-gray-800 rounded-full text-xs font-semibold text-gray-500">
                      <ShieldCheck size={14} /> Unassessed
                    </div>
                  </div>

                  {/* Explanation Placeholder */}
                  <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl space-y-2">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Explanation &amp; Insights</span>
                    <p className="text-xs text-gray-500 leading-relaxed italic">
                      Fill in the product details, rating, and review text on the left, then click "Save &amp; Run AI Analysis" to view predicted credibility metrics, risk classification, and linguistic feature breakdown.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── PRODUCT URL ANALYZER SUB-TAB ─── */}
      {subTab === 'analyzer' && (
        <div className="space-y-6">

          {/* URL Input Card */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent"></div>
            <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-accent/5 blur-3xl pointer-events-none"></div>

            <form onSubmit={handleAnalyzeUrl} className="space-y-5 max-w-3xl mx-auto text-center py-2 relative z-10">
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                    <Package size={16} className="text-accent" />
                  </div>
                  <h3 className="text-lg font-bold text-white tracking-tight">Product URL Analyzer</h3>
                </div>
                <p className="text-xs text-gray-400 max-w-lg mx-auto leading-relaxed">
                  Paste any product URL from <span className="text-orange-400 font-semibold">Amazon</span>, <span className="text-blue-400 font-semibold">Flipkart</span>, <span className="text-rose-400 font-semibold">Meesho</span>, <span className="text-pink-400 font-semibold">Myntra</span>, or <span className="text-red-400 font-semibold">Snapdeal</span> to retrieve trust evaluations and fake review analysis.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500">
                    <Globe size={14} />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Paste URL (e.g. https://www.amazon.in/dp/B08L5T...)"
                    value={productUrl}
                    onChange={(e) => { setProductUrl(e.target.value); setAnalyzerError(null); }}
                    className={`w-full bg-gray-950 border rounded-xl pl-10 pr-4 py-3 text-sm text-gray-300 placeholder-gray-600 focus:outline-none transition-colors ${
                      analyzerError ? 'border-danger/50 focus:border-danger' : 'border-gray-850 focus:border-accent'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={scraping || !productUrl.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-accent to-primary hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-accent/10 text-xs transition-all flex items-center gap-2 justify-center disabled:opacity-50 shrink-0"
                >
                  {scraping ? (
                    <><RefreshCw size={14} className="animate-spin" /><span>Analyzing...</span></>
                  ) : (
                    <><Zap size={14} /><span>Analyze URL</span></>
                  )}
                </button>
              </div>

              {/* Platform badges */}
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {['Amazon', 'Flipkart', 'Meesho', 'Myntra', 'Snapdeal'].map(p => (
                  <span key={p} className="px-2.5 py-1 text-[10px] font-bold text-gray-500 bg-gray-950 border border-gray-800 rounded-full">{p}</span>
                ))}
              </div>
            </form>
          </div>

          {/* Error State */}
          {analyzerError && !scraping && (
            <div className="flex items-start gap-3 p-4 bg-danger/10 border border-danger/30 rounded-2xl animate-in fade-in">
              <AlertCircle size={16} className="text-danger shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-danger">Analysis Failed</p>
                <p className="text-xs text-danger/80 mt-0.5">{analyzerError}</p>
              </div>
            </div>
          )}

          {/* Multi-step Loading Indicator */}
          {scraping && (
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-xl">
              <div className="max-w-sm mx-auto space-y-6">
                <div className="flex items-center gap-4 justify-center">
                  <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                    <RefreshCw size={20} className="text-accent animate-spin" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      {loadingStep === 1 && 'Extracting Product ID...'}
                      {loadingStep === 2 && 'Fetching Product Data...'}
                      {loadingStep === 3 && 'Running AI Analysis Models...'}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {loadingStep === 1 && 'Parsing URL structure and identifying platform'}
                      {loadingStep === 2 && 'Retrieving product metadata and review dataset'}
                      {loadingStep === 3 && 'Sentiment · Fake Detection · Trust Scoring'}
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  {[
                    { step: 1, label: 'Extract Product ID', icon: Globe },
                    { step: 2, label: 'Fetch Product Data', icon: Package },
                    { step: 3, label: 'Run AI Models', icon: Brain },
                  ].map(({ step, label, icon: Icon }) => (
                    <div key={step} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                      loadingStep > step ? 'bg-success/5 border-success/20' :
                      loadingStep === step ? 'bg-accent/5 border-accent/20' :
                      'bg-gray-950 border-gray-850'
                    }`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        loadingStep > step ? 'bg-success text-white' :
                        loadingStep === step ? 'bg-accent/20 text-accent' :
                        'bg-gray-800 text-gray-600'
                      }`}>
                        {loadingStep > step ? <CheckCircle2 size={12} /> : <Icon size={12} />}
                      </div>
                      <span className={`text-xs font-semibold ${
                        loadingStep > step ? 'text-success' :
                        loadingStep === step ? 'text-white' : 'text-gray-600'
                      }`}>{label}</span>
                      {loadingStep === step && (
                        <div className="ml-auto flex gap-0.5">
                          {[0,1,2].map(i => (
                            <div key={i} className="w-1 h-1 rounded-full bg-accent animate-bounce" style={{ animationDelay: `${i * 150}ms` }}></div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          {analyzerResult && !scraping && (() => {
            const { product, reviews: productReviews, analytics, mode } = analyzerResult;
            const isLive = mode === 'live';
            const hasReviews = productReviews && productReviews.length > 0;
            const platformCfg = getPlatformConfig(product.platform);
            const pagedReviews = hasReviews
              ? productReviews.slice(reviewPage * REVIEWS_PER_PAGE, (reviewPage + 1) * REVIEWS_PER_PAGE)
              : [];
            const totalPages = hasReviews ? Math.ceil(productReviews.length / REVIEWS_PER_PAGE) : 0;

            // Safe analytics — fall back to zeros when no reviews
            const safeAnalytics = hasReviews ? analytics : {
              trustScore: 0, genuinePercent: 0, suspiciousPercent: 0, fakePercent: 0,
              totalAnalyzed: 0, sentimentBreakdown: { positive: 0, neutral: 0, negative: 0 }
            };

            return (
              <div className="space-y-6 animate-in fade-in" key={product.id + product.url}>

                {/* Product Header Card */}
                <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent/20 to-transparent"></div>

                  {/* Live / Demo badge */}
                  {!isLive && (
                    <div className="absolute top-4 right-4">
                      <span className="flex items-center gap-1.5 px-3 py-1.5 bg-warning/10 border border-warning/30 rounded-full text-[10px] font-bold text-warning">
                        <Bot size={10} />
                        Demo Dataset Mode
                      </span>
                    </div>
                  )}
                  {isLive && (
                    <div className="absolute top-4 right-4">
                      <span className="flex items-center gap-1.5 px-3 py-1.5 bg-success/10 border border-success/30 rounded-full text-[10px] font-bold text-success">
                        <CheckCircle2 size={10} />
                        Live Analysis
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-5 items-start">
                    {/* Product Image — use image returned by API */}
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gray-950 border border-gray-800 flex items-center justify-center shrink-0 overflow-hidden">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          onError={(ev) => { ev.currentTarget.style.display = 'none'; ev.currentTarget.nextSibling.style.display = 'flex'; }}
                        />
                      ) : null}
                      <span className="text-4xl hidden items-center justify-center w-full h-full">
                        {product.category === 'electronics' ? '🎧' :
                         product.category === 'fashion' ? '👗' :
                         product.category === 'home' ? '🏠' :
                         product.category === 'beauty' ? '💄' :
                         product.category === 'books' ? '📚' : '📦'}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold rounded-full border ${platformCfg.bg} ${platformCfg.text}`}>
                          <Globe size={10} />
                          {platformCfg.label}
                        </span>
                        <span className="text-[10px] font-mono text-gray-600 bg-gray-950 px-2 py-1 rounded-full border border-gray-800">
                          ID: {product.id}
                        </span>
                        <span className="text-[10px] text-gray-600 capitalize bg-gray-950 px-2 py-1 rounded-full border border-gray-800">
                          {product.category}
                        </span>
                      </div>

                      <h3 className="text-lg font-extrabold text-white leading-tight">{product.name}</h3>

                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-1.5">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} size={13}
                              fill={s <= Math.round(product.rating) ? '#F59E0B' : 'none'}
                              className={s <= Math.round(product.rating) ? 'text-warning' : 'text-gray-700'}
                            />
                          ))}
                          <span className="text-sm font-bold text-white ml-1">{product.rating}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-400">
                          <Users size={12} className="text-gray-600" />
                          <span>{product.totalReviews.toLocaleString()} reviews</span>
                        </div>
                        <a
                          href={product.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-accent hover:underline"
                        >
                          <ExternalLink size={11} />
                          View Product
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* No Reviews Empty State */}
                {!hasReviews && (
                  <div className="bg-gray-900 border border-gray-800 rounded-3xl p-10 shadow-xl flex flex-col items-center gap-4 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gray-950 border border-gray-800 flex items-center justify-center">
                      <MessageSquare size={28} className="text-gray-700" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">No Reviews Found</h4>
                      <p className="text-xs text-gray-500 mt-1 max-w-xs leading-relaxed">
                        No reviews are available for this product. Trust Score, Genuine, Suspicious, and Fake percentages are all set to 0.
                      </p>
                    </div>
                  </div>
                )}

                {/* Analytics KPI Row — always shown, zeros when no reviews */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Trust Score */}
                  <div className="md:col-span-1 bg-gray-900 border border-gray-800 rounded-2xl p-5 flex flex-col items-center space-y-3 shadow-xl" style={{ borderTop: '3px solid #4F46E5' }}>
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Trust Score</span>
                    <div className="text-4xl font-black font-mono" style={{ color: safeAnalytics.trustScore >= 70 ? '#10B981' : safeAnalytics.trustScore >= 40 ? '#F59E0B' : '#EF4444' }}>
                      {safeAnalytics.trustScore}%
                    </div>
                    <div className="w-full h-2 bg-gray-950 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${safeAnalytics.trustScore}%`, backgroundColor: safeAnalytics.trustScore >= 70 ? '#10B981' : safeAnalytics.trustScore >= 40 ? '#F59E0B' : '#EF4444' }}></div>
                    </div>
                    <span className="text-[9px] text-gray-600 font-mono">Avg of {safeAnalytics.totalAnalyzed} reviews</span>
                  </div>

                  {/* Genuine */}
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between shadow-xl" style={{ borderTop: '3px solid #10B981' }}>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Genuine</span>
                      <CheckCircle2 size={14} className="text-success" />
                    </div>
                    <div className="mt-3">
                      <span className="text-3xl font-extrabold text-success font-mono">{safeAnalytics.genuinePercent}%</span>
                      <p className="text-[10px] text-gray-500 mt-1 font-mono">{hasReviews ? Math.round(productReviews.length * safeAnalytics.genuinePercent / 100) : 0} of {hasReviews ? productReviews.length : 0}</p>
                    </div>
                    <div className="h-1.5 bg-gray-950 rounded-full overflow-hidden mt-2">
                      <div className="h-full bg-success rounded-full transition-all duration-1000" style={{ width: `${safeAnalytics.genuinePercent}%` }}></div>
                    </div>
                  </div>

                  {/* Suspicious */}
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between shadow-xl" style={{ borderTop: '3px solid #F59E0B' }}>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Suspicious</span>
                      <AlertTriangle size={14} className="text-warning" />
                    </div>
                    <div className="mt-3">
                      <span className="text-3xl font-extrabold text-warning font-mono">{safeAnalytics.suspiciousPercent}%</span>
                      <p className="text-[10px] text-gray-500 mt-1 font-mono">{hasReviews ? Math.round(productReviews.length * safeAnalytics.suspiciousPercent / 100) : 0} of {hasReviews ? productReviews.length : 0}</p>
                    </div>
                    <div className="h-1.5 bg-gray-950 rounded-full overflow-hidden mt-2">
                      <div className="h-full bg-warning rounded-full transition-all duration-1000" style={{ width: `${safeAnalytics.suspiciousPercent}%` }}></div>
                    </div>
                  </div>

                  {/* Fake */}
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between shadow-xl" style={{ borderTop: '3px solid #EF4444' }}>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Fake</span>
                      <AlertOctagon size={14} className="text-danger" />
                    </div>
                    <div className="mt-3">
                      <span className="text-3xl font-extrabold text-danger font-mono">{safeAnalytics.fakePercent}%</span>
                      <p className="text-[10px] text-gray-500 mt-1 font-mono">{hasReviews ? Math.round(productReviews.length * safeAnalytics.fakePercent / 100) : 0} of {hasReviews ? productReviews.length : 0}</p>
                    </div>
                    <div className="h-1.5 bg-gray-950 rounded-full overflow-hidden mt-2">
                      <div className="h-full bg-danger rounded-full transition-all duration-1000" style={{ width: `${safeAnalytics.fakePercent}%` }}></div>
                    </div>
                  </div>
                </div>

                {/* Sentiment Breakdown — only when reviews exist */}
                {hasReviews && (
                <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp size={16} className="text-accent" />
                    <h3 className="text-sm font-bold text-white">Sentiment Distribution</h3>
                    <span className="text-[10px] text-gray-600 font-mono ml-auto">{safeAnalytics.totalAnalyzed} reviews analyzed</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: 'Positive', count: safeAnalytics.sentimentBreakdown.positive, color: '#10B981', bgClass: 'bg-success' },
                      { label: 'Neutral', count: safeAnalytics.sentimentBreakdown.neutral, color: '#F59E0B', bgClass: 'bg-warning' },
                      { label: 'Negative', count: safeAnalytics.sentimentBreakdown.negative, color: '#EF4444', bgClass: 'bg-danger' },
                    ].map((s, i) => (
                      <div key={i} className="text-center space-y-2">
                        <div className="text-2xl font-extrabold font-mono" style={{ color: s.color }}>{s.count}</div>
                        <div className="h-2 bg-gray-950 rounded-full overflow-hidden">
                          <div className={`h-full ${s.bgClass} rounded-full`} style={{ width: `${safeAnalytics.totalAnalyzed ? Math.round((s.count / safeAnalytics.totalAnalyzed) * 100) : 0}%` }}></div>
                        </div>
                        <div className="text-[10px] text-gray-500 font-semibold">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
                )}

                {/* Per-Review Table — only when reviews exist */}
                {hasReviews && (
                <div className="bg-gray-900 border border-gray-800 rounded-3xl shadow-xl overflow-hidden">
                  <div className="flex items-center justify-between p-5 border-b border-gray-800">
                    <div className="flex items-center gap-2">
                      <ShieldCheck size={16} className="text-primary-light" />
                      <h3 className="text-sm font-bold text-white">Review-by-Review AI Analysis</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-600 font-mono">{productReviews.length} reviews</span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-gray-400 border-collapse min-w-[800px]">
                      <thead>
                        <tr className="bg-gray-950 border-b border-gray-800">
                          <th className="p-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Review</th>
                          <th className="p-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">Rating</th>
                          <th className="p-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">
                            <div className="flex items-center justify-center gap-1"><Bot size={10} className="text-accent" />AI %</div>
                          </th>
                          <th className="p-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">
                            <div className="flex items-center justify-center gap-1"><Brain size={10} className="text-primary-light" />Human %</div>
                          </th>
                          <th className="p-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">Fake Prob%</th>
                          <th className="p-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">Trust %</th>
                          <th className="p-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">Verdict</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedReviews.map((rev, idx) => (
                          <tr
                            key={rev.id}
                            className={`border-b border-gray-900 transition-colors hover:bg-gray-800/30 ${
                              rev.verdict === 'fake' ? 'bg-danger/3' :
                              rev.verdict === 'suspicious' ? 'bg-warning/3' : ''
                            }`}
                          >
                            <td className="p-4 max-w-xs">
                              <div className="space-y-1.5">
                                <p className="text-gray-300 italic text-[11px] leading-relaxed line-clamp-2">"{rev.text}"</p>
                                <div className="flex items-center gap-2">
                                  <span className="text-[9px] text-gray-600 font-mono">{rev.author}</span>
                                  <span className="text-[9px] text-gray-700">•</span>
                                  <span className="text-[9px] text-gray-600">{rev.date}</span>
                                  {rev.verified && (
                                    <span className="text-[9px] text-success font-semibold flex items-center gap-0.5">
                                      <CheckCircle2 size={8} />Verified
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-center">
                              <div className="flex items-center justify-center gap-0.5">
                                {[1,2,3,4,5].map(s => (
                                  <Star key={s} size={9}
                                    fill={s <= rev.rating ? '#F59E0B' : 'none'}
                                    className={s <= rev.rating ? 'text-warning' : 'text-gray-800'}
                                  />
                                ))}
                              </div>
                            </td>
                            <td className="p-4 text-center">
                              <span className={`font-bold font-mono text-xs ${rev.aiScore >= 60 ? 'text-danger' : rev.aiScore >= 35 ? 'text-warning' : 'text-gray-400'}`}>
                                {rev.aiScore}%
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <span className={`font-bold font-mono text-xs ${rev.humanScore >= 75 ? 'text-success' : rev.humanScore >= 50 ? 'text-warning' : 'text-danger'}`}>
                                {rev.humanScore}%
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <span className={`font-bold font-mono text-xs ${rev.fakeProbability >= 60 ? 'text-danger' : rev.fakeProbability >= 35 ? 'text-warning' : 'text-gray-400'}`}>
                                {rev.fakeProbability}%
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <span className={`font-bold font-mono text-xs ${rev.trustScore >= 70 ? 'text-success' : rev.trustScore >= 40 ? 'text-warning' : 'text-danger'}`}>
                                {rev.trustScore}%
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              {getVerdictBadge(rev.verdict)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between px-5 py-3 border-t border-gray-800 bg-gray-950">
                      <span className="text-[10px] text-gray-600 font-mono">
                        Showing {reviewPage * REVIEWS_PER_PAGE + 1}–{Math.min((reviewPage + 1) * REVIEWS_PER_PAGE, productReviews.length)} of {productReviews.length}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setReviewPage(p => Math.max(0, p - 1))}
                          disabled={reviewPage === 0}
                          className="px-3 py-1.5 text-[10px] font-bold bg-gray-900 border border-gray-800 rounded-lg text-gray-400 hover:text-white disabled:opacity-40 transition-all"
                        >
                          ← Prev
                        </button>
                        {Array.from({ length: totalPages }).map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setReviewPage(i)}
                            className={`w-7 h-7 text-[10px] font-bold rounded-lg transition-all ${
                              reviewPage === i ? 'bg-accent text-white' : 'bg-gray-900 border border-gray-800 text-gray-500 hover:text-white'
                            }`}
                          >{i + 1}</button>
                        ))}
                        <button
                          onClick={() => setReviewPage(p => Math.min(totalPages - 1, p + 1))}
                          disabled={reviewPage === totalPages - 1}
                          className="px-3 py-1.5 text-[10px] font-bold bg-gray-900 border border-gray-800 rounded-lg text-gray-400 hover:text-white disabled:opacity-40 transition-all"
                        >
                          Next →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                )}

              </div>
            );
          })()}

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

      {/* Confirmation Dialog Modal */}
      {showConfirmReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-danger">
              <div className="w-10 h-10 rounded-full bg-danger/10 flex items-center justify-center">
                <AlertTriangle size={20} />
              </div>
              <h3 className="text-base font-bold text-white">Report Review</h3>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed">
              Are you sure you want to report this review to the administrator for suspicious activity or promotional content?
            </p>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmReport(false)}
                className="px-4 py-2 rounded-xl bg-gray-950 border border-gray-850 hover:bg-gray-800 text-xs font-semibold text-gray-300 transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowConfirmReport(false);
                  if (checkerResult) {
                    await handleReportReview(checkerResult.rawId);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-danger hover:bg-danger/90 text-xs font-bold text-white shadow-lg shadow-danger/25 transition-all"
              >
                Confirm Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
