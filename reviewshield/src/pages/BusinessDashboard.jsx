import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, ShieldAlert, CheckCircle2, Percent, Star, 
  UploadCloud, FileText, Download, Filter, RefreshCw, BarChart2, Plus, Package
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, 
  BarChart, Bar, Legend, LineChart, Line, PieChart, Pie, Cell 
} from 'recharts';
import { ApiService } from '../services/api';

export default function BusinessDashboard({ activeSubTab, user, onRefresh }) {
  const subTab = activeSubTab || 'business-analytics';
  const [localSubTab, setLocalSubTab] = useState(null);
  const [selectedReviewIdx, setSelectedReviewIdx] = useState(0);
  const [latestReport, setLatestReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  
  // Bulk Upload states
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    setLocalSubTab(null);
    setSelectedReviewIdx(0);
  }, [activeSubTab]);

  const currentTab = localSubTab || subTab;

  useEffect(() => {
    const fetchLatestReport = async () => {
      if (currentTab === 'reports') {
        if (uploadResults) {
          setLatestReport(uploadResults);
        } else {
          setLoadingReport(true);
          try {
            const data = await ApiService.getLatestBusinessUpload();
            if (data && data.upload_id) {
              setLatestReport(data);
            } else {
              setLatestReport(null);
            }
          } catch (err) {
            console.error("Failed to load latest business report:", err);
          } finally {
            setLoadingReport(false);
          }
        }
      }
    };
    fetchLatestReport();
  }, [currentTab, uploadResults]);

  const downloadCSV = (reviewsList, filename) => {
    if (!reviewsList || reviewsList.length === 0) return;
    const headers = ["ReviewText", "Rating", "Category", "Sentiment", "Prediction", "Confidence", "HealthScore", "CompetitorRisk", "SpamRisk", "DuplicateRisk"];
    const csvRows = [headers.join(",")];
    reviewsList.forEach(r => {
      const row = [
        `"${(r.text || r.ReviewText || "").split('"').join('""')}"`,
        r.rating ?? r.Rating ?? "",
        r.category ?? r.Category ?? "",
        r.sentiment ?? r.Sentiment ?? "",
        r.prediction ?? r.Prediction ?? "",
        r.confidence ?? r.Confidence ?? "",
        r.health_score ?? r.HealthScore ?? "",
        r.competitor_risk ?? r.CompetitorRisk ?? "",
        r.spam_risk ?? r.SpamRisk ?? "",
        r.duplicate_risk ?? r.DuplicateRisk ?? ""
      ];
      csvRows.push(row.join(","));
    });
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const businessId = user?.id || user?.UserID || 2;

  // Real database states
  const [products, setProducts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // New Product Modal state
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState('Electronics');
  const [newProdDesc, setNewProdDesc] = useState('');

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState("all");

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleBulkUpload(e.target.files[0]);
    }
  };

  // Load products and analytics from MySQL API
  const loadData = async () => {
    setLoading(true);
    try {
      const [prodsData, statsData] = await Promise.all([
        ApiService.getProducts(businessId),
        ApiService.getBusinessAnalytics(businessId)
      ]);
      setProducts(prodsData);
      setAnalytics(statsData);
    } catch (err) {
      console.error('Failed to load business data from MySQL:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [businessId]);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newProdName.trim()) return;

    try {
      await ApiService.createProduct({
        BusinessID: businessId,
        ProductName: newProdName,
        Category: newProdCat,
        Description: newProdDesc
      });
      setNewProdName('');
      setNewProdDesc('');
      setShowAddProduct(false);
      loadData();
    } catch (err) {
      console.error('Failed to add product to MySQL:', err);
    }
  };

  // Trigger bulk upload real API
  const handleBulkUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    setUploadProgress(10);
    setUploadResults(null);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 15;
      });
    }, 100);

    try {
      const res = await ApiService.uploadBusinessDataset(file, businessId);
      clearInterval(interval);
      setUploadProgress(100);
      setUploadResults(res);
      loadData();
      if (onRefresh) onRefresh();
    } catch (err) {
      clearInterval(interval);
      console.error("Bulk upload failed:", err);
      alert("Failed to upload dataset: " + err.message);
    } finally {
      setTimeout(() => setUploading(false), 500);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleBulkUpload(e.dataTransfer.files[0]);
    }
  };

  const totalRev = analytics?.TotalReviews || 0;
  const fakeRev = analytics?.FakeReviews || 0;
  const genRev = analytics?.GenuineReviews || 0;
  const suspRev = analytics?.SuspiciousReviews || 0;
  const trustScore = analytics?.OverallTrustScore || 100.0;

  const kpis = [
    { title: "Total Catalog Reviews", val: totalRev, change: "MySQL Synced", status: "up", color: "#4F46E5" },
    { title: "Fake Reviews Flagged", val: fakeRev, change: `${Math.round((fakeRev/(totalRev||1))*100)}% of total`, status: "neutral", color: "#EF4444" },
    { title: "Suspicious Postings", val: suspRev, change: `${Math.round((suspRev/(totalRev||1))*100)}% of total`, status: "neutral", color: "#F59E0B" },
    { title: "Genuine Reviews", val: genRev, change: `${Math.round((genRev/(totalRev||1))*100)}% of total`, status: "up", color: "#10B981" },
    { title: "Avg Portfolio Trust", val: `${trustScore}%`, change: "Calculated", status: "up", color: "#06B6D4" }
  ];

  const filteredProducts = products.filter(p => {
    return selectedCategory === 'all' || p.Category === selectedCategory;
  });

  const monthlyTrends = [
    { month: 'Jan', genuine: 65, suspicious: 12, fake: 8 },
    { month: 'Feb', genuine: 78, suspicious: 15, fake: 14 },
    { month: 'Mar', genuine: 92, suspicious: 22, fake: 25 },
    { month: 'Apr', genuine: 85, suspicious: 18, fake: 12 },
    { month: 'May', genuine: 110, suspicious: 28, fake: 18 },
    { month: 'Jun', genuine: genRev || 120, suspicious: suspRev || 20, fake: fakeRev || 16 }
  ];

  return (
    <div className="space-y-6">
      {/* ─── BUSINESS ANALYTICS TAB ─── */}
      {currentTab === 'business-analytics' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 flex justify-between items-center">
            <div>
              <span className="text-[10px] font-bold text-accent font-mono uppercase tracking-widest">Business Operations Portal</span>
              <h2 className="text-xl font-bold text-white mt-1">Catalog Trust & Anti-Fake Dashboard</h2>
              <p className="text-xs text-gray-400">Live database metrics for {user?.name || user?.FullName || 'Brand Protection'}</p>
            </div>
            <button
              onClick={() => setShowAddProduct(true)}
              className="px-4 py-2.5 bg-primary hover:bg-primary-light text-white font-bold rounded-xl text-xs transition-all shadow-lg flex items-center gap-2"
            >
              <Plus size={14} />
              <span>Add Product</span>
            </button>
          </div>

          {/* Add Product Modal */}
          {showAddProduct && (
            <div className="bg-gray-900 border border-primary/30 rounded-3xl p-6 shadow-2xl space-y-4 animate-in fade-in">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Package size={18} className="text-primary-light" />
                <span>Add New Catalog Product to MySQL</span>
              </h3>
              <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-400">Product Name</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. ReviewShield Pro Hub"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2 text-sm text-gray-300 focus:outline-none focus:border-primary mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-400">Category</label>
                  <select
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2 text-sm text-gray-300 focus:outline-none focus:border-primary mt-1"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Audio">Audio</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Fitness">Fitness</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-400">Description</label>
                  <input
                    type="text"
                    placeholder="Short product overview"
                    value={newProdDesc}
                    onChange={(e) => setNewProdDesc(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2 text-sm text-gray-300 focus:outline-none focus:border-primary mt-1"
                  />
                </div>
                <div className="md:col-span-3 flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddProduct(false)}
                    className="px-4 py-2 bg-gray-950 text-gray-400 text-xs font-semibold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-accent hover:opacity-90 text-white text-xs font-bold rounded-xl shadow"
                  >
                    Save Product
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {kpis.map((kpi, idx) => (
              <div 
                key={idx} 
                className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex flex-col justify-between shadow-md"
                style={{ borderLeft: `3px solid ${kpi.color}` }}
              >
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{kpi.title}</span>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-white font-mono">{kpi.val}</span>
                  <span className="text-[10px] font-bold text-gray-400">
                    {kpi.change}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Recharts Graphs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Area Chart: Volume Monthly Trend */}
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-4">Monthly Detection & Volume Trend</h3>
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrends}>
                    <defs>
                      <linearGradient id="colorGen" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorFake" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="month" stroke="#6b7280" tickLine={false} />
                    <YAxis stroke="#6b7280" tickLine={false} />
                    <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151' }} />
                    <Legend />
                    <Area type="monotone" dataKey="genuine" stroke="#10B981" fillOpacity={1} fill="url(#colorGen)" />
                    <Area type="monotone" dataKey="fake" stroke="#EF4444" fillOpacity={1} fill="url(#colorFake)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bar Chart: Detection breakdown */}
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-4">Detection Breakdown Over Time</h3>
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="month" stroke="#6b7280" tickLine={false} />
                    <YAxis stroke="#6b7280" tickLine={false} />
                    <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151' }} />
                    <Legend />
                    <Bar dataKey="genuine" fill="#10B981" stackId="a" />
                    <Bar dataKey="suspicious" fill="#F59E0B" stackId="a" />
                    <Bar dataKey="fake" fill="#EF4444" stackId="a" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Product Threat Matrix table */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 border-b border-gray-850 pb-4">
              <div>
                <h3 className="text-sm font-bold text-white">Catalog Products (MySQL)</h3>
                <p className="text-xs text-gray-500 mt-1">Managed products registered under your Business account</p>
              </div>
              
              <div className="flex items-center gap-2">
                <Filter size={14} className="text-gray-500" />
                <select 
                  value={selectedCategory} 
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-gray-950 border border-gray-850 rounded-lg text-xs text-gray-300 px-3 py-1.5 focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Audio">Audio</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Fitness">Fitness</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-850 bg-gray-950/40">
              <table className="w-full text-left text-xs text-gray-400 border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-950">
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Product ID</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Product Name</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Category</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Launch Date</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((p) => (
                      <tr key={p.ProductID} className="border-b border-gray-900 hover:bg-gray-900/30 transition-colors">
                        <td className="p-4 font-bold font-mono text-accent">PRD-{p.ProductID}</td>
                        <td className="p-4 font-bold text-white">{p.ProductName}</td>
                        <td className="p-4">{p.Category}</td>
                        <td className="p-4 font-mono">{p.LaunchDate || 'N/A'}</td>
                        <td className="p-4 text-gray-400 truncate max-w-xs">{p.Description || 'None'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-600 font-medium">
                        No products found for this business. Click "Add Product" above to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── BULK UPLOAD TAB ─── */}
      {currentTab === 'bulk-upload' && (
        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white mb-4">Bulk Dataset Processor</h3>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".csv, .xlsx, .xls" 
              onChange={handleFileSelect} 
            />
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
                dragActive ? "border-primary bg-primary/5" : "border-gray-800 hover:border-gray-700 bg-gray-950/20"
              }`}
            >
              <div className="flex flex-col items-center justify-center space-y-3">
                <UploadCloud size={40} className="text-gray-500" />
                <p className="text-sm font-semibold text-white">Drag & drop your CSV or Excel dataset here</p>
                <p className="text-xs text-gray-500">Uploads reviews directly into your MySQL Database</p>
                <button 
                  type="button" 
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current.click();
                  }}
                  className="px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-lg transition-colors shadow"
                >
                  Browse & Ingest
                </button>
              </div>
            </div>

            {uploading && (
              <div className="mt-6 p-4 bg-gray-950 rounded-2xl border border-gray-850 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <RefreshCw size={12} className="animate-spin text-accent" />
                    <span>Writing records to MySQL...</span>
                  </span>
                  <span className="font-mono text-gray-400">{uploadProgress}%</span>
                </div>
                <div className="h-2 bg-gray-900 rounded-full overflow-hidden">
                  <div className="h-full bg-accent rounded-full transition-all duration-150" style={{ width: `${uploadProgress}%` }}></div>
                </div>
              </div>
            )}
          </div>

          {uploadResults && !uploading && (
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl animate-in fade-in space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-white text-base">Bulk Analysis Dashboard</h4>
                <div className="flex items-center gap-2">
                  {((uploadResults.fake > 0 || uploadResults.suspicious > 0) || 
                    (uploadResults.flagged_reviews && uploadResults.flagged_reviews.length > 0)) && (
                    <button
                      onClick={() => {
                        setLocalSubTab('explainable-ai');
                      }}
                      className="px-4 py-2 bg-accent hover:opacity-90 text-white text-xs font-bold rounded-xl transition-all shadow"
                    >
                      View Explainable AI Report
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setLocalSubTab('reports');
                    }}
                    className="px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl transition-all shadow"
                  >
                    Generate Business Report
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                {[
                  { label: "TOTAL INGESTED", val: uploadResults.total_reviews || uploadResults.totalReviews, color: "text-white" },
                  { label: "GENUINE DETECTED", val: uploadResults.genuine, color: "text-success" },
                  { label: "SUSPICIOUS FLAG", val: uploadResults.suspicious, color: "text-warning" },
                  { label: "COORDINATED FAKES", val: uploadResults.fake, color: "text-danger" }
                ].map((stat, idx) => (
                  <div key={idx} className="bg-gray-950 border border-gray-850 p-3.5 rounded-xl">
                    <span className="text-[9px] text-gray-500 font-mono font-bold block">{stat.label}</span>
                    <p className={`text-xl font-bold mt-1.5 ${stat.color}`}>{stat.val}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-950 border border-gray-850 p-5 rounded-2xl">
                  <h5 className="text-xs font-bold text-gray-400 mb-4 uppercase tracking-wider">Business Health</h5>
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-black text-primary-light">{uploadResults.businessHealthScore}%</div>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      Overall health score based on rating distribution and absence of risk factors in the dataset.
                    </p>
                  </div>
                </div>

                <div className="bg-gray-950 border border-gray-850 p-5 rounded-2xl grid grid-cols-2 gap-4">
                  {[
                    { label: "Competitor Risk", val: uploadResults.competitorAttackRisk + "%" },
                    { label: "Spam Campaign", val: uploadResults.spamCampaignRisk + "%" },
                    { label: "Duplicate Clusters", val: uploadResults.duplicateReviewClusters + "%" },
                    { label: "Burst Anomalies", val: uploadResults.competitorAttackRisk > 40 ? "Detected" : "Clear" }
                  ].map((risk, idx) => (
                    <div key={idx}>
                      <span className="text-[10px] font-bold text-gray-500 uppercase">{risk.label}</span>
                      <p className="text-lg font-bold text-white mt-1">{risk.val}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── REPORTS GENERATOR TAB ─── */}
      {currentTab === 'reports' && (
        <div className="space-y-6 animate-in fade-in">
          {loadingReport ? (
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-10 text-center text-gray-400">
              <RefreshCw size={24} className="animate-spin mx-auto mb-2 text-accent" />
              <span>Fetching latest business ML report...</span>
            </div>
          ) : latestReport ? (
            <div className="space-y-6">
              
              {/* Executive Summary Card */}
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-bold text-accent font-mono uppercase tracking-widest">Executive Summary</span>
                    <h2 className="text-xl font-bold text-white mt-1">Brand Integrity & Review Authenticity Report</h2>
                  </div>
                  <span className="px-3 py-1.5 bg-gray-950 border border-gray-850 rounded-xl text-xs text-gray-400 font-mono">
                    ID: {latestReport.upload_id}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
                  <div className="bg-gray-950 border border-gray-850 p-4 rounded-xl">
                    <span className="text-[10px] text-gray-500 font-bold uppercase">Dataset Name</span>
                    <p className="text-sm font-semibold text-white mt-1 truncate">{latestReport.fileName || "N/A"}</p>
                  </div>
                  <div className="bg-gray-950 border border-gray-850 p-4 rounded-xl">
                    <span className="text-[10px] text-gray-500 font-bold uppercase">Analysis Date</span>
                    <p className="text-sm font-semibold text-white mt-1">
                      {latestReport.uploadDate ? new Date(latestReport.uploadDate).toLocaleString() : "N/A"}
                    </p>
                  </div>
                  <div className="bg-gray-950 border border-gray-850 p-4 rounded-xl">
                    <span className="text-[10px] text-gray-500 font-bold uppercase">Total Reviews Ingested</span>
                    <p className="text-xl font-bold text-white mt-0.5">{latestReport.total_reviews || latestReport.totalReviews}</p>
                  </div>
                  <div className="bg-gray-950 border border-gray-850 p-4 rounded-xl">
                    <span className="text-[10px] text-gray-500 font-bold uppercase">Business Health Score</span>
                    <p className="text-xl font-bold text-primary-light mt-0.5">{latestReport.businessHealthScore}%</p>
                  </div>
                </div>
              </div>

              {/* Classification & Risk Columns */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Classification Summary with Pie Chart */}
                <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                  <h3 className="text-sm font-bold text-white mb-4">Classification Proportions</h3>
                  <div className="h-[180px] flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: "Genuine", value: latestReport.genuine || 0, color: "#10B981" },
                            { name: "Suspicious", value: latestReport.suspicious || 0, color: "#F59E0B" },
                            { name: "Fake", value: latestReport.fake || 0, color: "#EF4444" }
                          ].filter(d => d.value > 0)}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {
                            [
                              { name: "Genuine", value: latestReport.genuine || 0, color: "#10B981" },
                              { name: "Suspicious", value: latestReport.suspicious || 0, color: "#F59E0B" },
                              { name: "Fake", value: latestReport.fake || 0, color: "#EF4444" }
                            ].filter(d => d.value > 0).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))
                          }
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs mt-4">
                    <div className="bg-gray-950 p-2 rounded-lg">
                      <span className="text-[10px] text-success font-bold block">Genuine</span>
                      <span className="font-bold text-white">{latestReport.genuine}</span>
                    </div>
                    <div className="bg-gray-950 p-2 rounded-lg">
                      <span className="text-[10px] text-warning font-bold block">Suspicious</span>
                      <span className="font-bold text-white">{latestReport.suspicious}</span>
                    </div>
                    <div className="bg-gray-950 p-2 rounded-lg">
                      <span className="text-[10px] text-danger font-bold block">Fake</span>
                      <span className="font-bold text-white">{latestReport.fake}</span>
                    </div>
                  </div>
                </div>

                {/* Risk Analysis Matrix */}
                <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                  <h3 className="text-sm font-bold text-white mb-4">Risk Threat Matrix</h3>
                  <div className="space-y-4 my-auto">
                    {[
                      { label: "Competitor Attack Risk", val: latestReport.competitorAttackRisk, color: "bg-danger" },
                      { label: "Spam Campaign Risk", val: latestReport.spamCampaignRisk, color: "bg-warning" },
                      { label: "Duplicate Reviews Risk", val: latestReport.duplicateReviewClusters, color: "bg-primary-light" }
                    ].map((risk, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-400 font-semibold">{risk.label}</span>
                          <span className="text-white font-bold">{risk.val}%</span>
                        </div>
                        <div className="h-2 bg-gray-950 rounded-full overflow-hidden">
                          <div className={`h-full ${risk.color}`} style={{ width: `${risk.val}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-gray-950 p-3.5 rounded-xl flex items-center justify-between text-xs mt-4">
                    <span className="text-gray-500 font-bold uppercase">Burst Anomalies</span>
                    <span className={`px-2 py-0.5 font-bold rounded-lg ${
                      latestReport.competitorAttackRisk > 40 ? "bg-danger/10 text-danger" : "bg-success/10 text-success"
                    }`}>
                      {latestReport.competitorAttackRisk > 40 ? "Anomaly Detected" : "Normal Velocity"}
                    </span>
                  </div>
                </div>

                {/* Explainable AI Findings summary */}
                <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                  <h3 className="text-sm font-bold text-white mb-4">Explainable AI Findings</h3>
                  <div className="space-y-3.5 text-xs">
                    <p className="text-gray-400 leading-relaxed">
                      The Business ML pipeline analyzed text-level features combined with coordinate heuristics. Top predictive components across flagged reviews:
                    </p>
                    
                    {latestReport.flagged_reviews && latestReport.flagged_reviews.length > 0 ? (
                      (() => {
                        const firstFlagged = latestReport.flagged_reviews[0];
                        const imps = firstFlagged.explainability?.feature_importances || {};
                        const topFeatures = Object.entries(imps)
                          .sort((a, b) => b[1] - a[1])
                          .slice(0, 3);
                        return (
                          <div className="space-y-2">
                            <span className="text-[10px] text-gray-500 font-bold uppercase block">Highest Feature Contributors:</span>
                            {topFeatures.map(([feat, weight], idx) => (
                              <div key={idx} className="flex justify-between items-center bg-gray-950 px-3 py-2 rounded-lg">
                                <span className="font-semibold text-gray-300">{feat}</span>
                                <span className="font-mono text-accent">{Math.round(weight * 100)}% Weight</span>
                              </div>
                            ))}
                          </div>
                        );
                      })()
                    ) : (
                      <div className="text-center text-gray-500 py-4">No Fake/Suspicious reviews flagged to explain.</div>
                    )}
                  </div>
                </div>

              </div>

              {/* Flagged Review Table */}
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-bold text-white">Flagged Reviews Analysis Details</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-gray-800 text-gray-500 font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">Review Text</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Sentiment</th>
                        <th className="py-3 px-4">Verdict</th>
                        <th className="py-3 px-4">Confidence</th>
                        <th className="py-3 px-4">Primary Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(latestReport.flagged_reviews || []).map((rev, idx) => {
                        let reason = "Suspected duplicate template";
                        const raw = rev.explainability?.raw_features || {};
                        if (parseFloat(raw['Burst Score'] || 0) > 0.5) {
                          reason = "High burst posting volume";
                        } else if (String(raw['Campaign Flag']) === "1") {
                          reason = "Coordinated campaign trigger";
                        } else if (raw['Sentiment'] === 'Negative' && parseFloat(raw['Rating'] || 5) <= 2) {
                          reason = "Highly negative competitor attack";
                        }
                        
                        return (
                          <tr key={idx} className="border-b border-gray-850 hover:bg-gray-800/40 transition-colors">
                            <td className="py-3.5 px-4 text-gray-300 max-w-[260px] truncate">{rev.text}</td>
                            <td className="py-3.5 px-4 text-gray-400">{rev.category}</td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                rev.sentiment === 'Positive' ? "bg-success/10 text-success" : 
                                rev.sentiment === 'Negative' ? "bg-danger/10 text-danger" : "bg-gray-800 text-gray-400"
                              }`}>
                                {rev.sentiment}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                rev.prediction === 'Fake' ? "bg-danger/10 text-danger border border-danger/25" : "bg-warning/10 text-warning border border-warning/25"
                              }`}>
                                {rev.prediction}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-white">{Math.round(rev.confidence * 100)}%</td>
                            <td className="py-3.5 px-4 text-accent font-semibold">{reason}</td>
                          </tr>
                        );
                      })}
                      {(latestReport.flagged_reviews || []).length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-gray-500">No Fake or Suspicious reviews detected in this dataset.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dynamic Business Recommendations */}
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-bold text-white">Dynamic Brand Recommendations</h3>
                <ul className="list-disc list-inside text-xs text-gray-300 space-y-2.5 leading-relaxed">
                  {latestReport.competitorAttackRisk > 40 && (
                    <li className="marker:text-accent pl-1">
                      <strong className="text-white">Active Competitor Attack Mitigation:</strong> A coordinated burst of negative reviews was detected. Pausing promotional landing pages and verifying purchase histories is strongly recommended to protect brand authority.
                    </li>
                  )}
                  {latestReport.spamCampaignRisk > 40 && (
                    <li className="marker:text-accent pl-1">
                      <strong className="text-white">Spam Campaign Countermeasures:</strong> Prominent spam templates were flagged. We advise adding CAPTCHAs or additional email validations to the reviewer creation flow.
                    </li>
                  )}
                  {latestReport.duplicateReviewClusters > 40 && (
                    <li className="marker:text-accent pl-1">
                      <strong className="text-white">Duplicate Review Cleanup:</strong> Identical or highly similar review templates were ingested. Execute database query pruning tasks to delete clustered duplications.
                    </li>
                  )}
                  <li className="marker:text-accent pl-1">
                    <strong className="text-white">Regular Monitoring:</strong> Set up automated schedules for business review uploads to check daily velocity variations.
                  </li>
                </ul>
              </div>

              {/* Download / Export Options */}
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
                <h3 className="text-sm font-bold text-white mb-4">Export Analysis Reports</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      name: "PDF Executive Report",
                      desc: "Formatted PDF summary with Executive Summary, threat matrix, and business action items.",
                      action: () => window.print(),
                      label: "Download PDF"
                    },
                    {
                      name: "Flagged Reviews Log",
                      desc: "Download a CSV file containing all flagged reviews, prediction scores, and reason descriptors.",
                      action: () => downloadCSV(latestReport.flagged_reviews, `flagged_reviews_${latestReport.upload_id}.csv`),
                      label: "Download Flagged CSV"
                    },
                    {
                      name: "Complete Dataset Results",
                      desc: "Export complete analysis list (including Genuine reviews) with all model attribution metadata.",
                      action: () => downloadCSV(latestReport.all_reviews, `complete_analysis_${latestReport.upload_id}.csv`),
                      label: "Download Full CSV"
                    }
                  ].map((exportOpt, idx) => (
                    <div key={idx} className="bg-gray-950 border border-gray-850 p-4 rounded-2xl flex flex-col justify-between space-y-4">
                      <div>
                        <h4 className="font-bold text-white text-xs">{exportOpt.name}</h4>
                        <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">{exportOpt.desc}</p>
                      </div>
                      <button 
                        onClick={exportOpt.action}
                        className="w-full px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white border border-gray-850 rounded-xl text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Download size={12} />
                        <span>{exportOpt.label}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 text-center text-gray-400 space-y-4">
              <ShieldAlert size={36} className="mx-auto text-warning" />
              <div>
                <h3 className="font-bold text-white text-sm">No Report Generated Yet</h3>
                <p className="text-xs text-gray-500 mt-1">You must first upload and analyze a business dataset in the Bulk Upload tab.</p>
              </div>
              <button
                onClick={() => setLocalSubTab('bulk-upload')}
                className="px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl transition-all shadow"
              >
                Go to Bulk Upload
              </button>
            </div>
          )}
        </div>
      )}

      {/* ─── EXPLAINABLE AI TAB ─── */}
      {currentTab === 'explainable-ai' && uploadResults && (
        <div className="space-y-6 animate-in fade-in">
          {/* Header Banner */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 flex justify-between items-center">
            <div>
              <span className="text-[10px] font-bold text-accent font-mono uppercase tracking-widest">Explainable AI Report</span>
              <h2 className="text-xl font-bold text-white mt-1">Authenticity Attribution Analysis</h2>
              <p className="text-xs text-gray-400">
                Detailed feature weights and prediction heuristics for batch run {uploadResults.upload_id}
              </p>
            </div>
            <button
              onClick={() => setLocalSubTab('bulk-upload')}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-2"
            >
              Back to Uploads
            </button>
          </div>

          {/* Metric Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { label: "TOTAL INGESTED", val: uploadResults.total_reviews || uploadResults.totalReviews, color: "text-white" },
              { label: "GENUINE DETECTED", val: uploadResults.genuine, color: "text-success" },
              { label: "SUSPICIOUS FLAG", val: uploadResults.suspicious, color: "text-warning" },
              { label: "COORDINATED FAKES", val: uploadResults.fake, color: "text-danger" }
            ].map((stat, idx) => (
              <div key={idx} className="bg-gray-900 border border-gray-800 p-4 rounded-2xl">
                <span className="text-[9px] text-gray-500 font-mono font-bold block">{stat.label}</span>
                <p className={`text-xl font-bold mt-1.5 ${stat.color}`}>{stat.val}</p>
              </div>
            ))}
          </div>

          {/* Core Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left side: Flagged Review Table */}
            <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white">Flagged Reviews ({uploadResults.flagged_reviews?.length || 0})</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-800 text-gray-500 font-bold uppercase tracking-wider">
                      <th className="py-3 px-4">Review Segment</th>
                      <th className="py-3 px-4">Verdict</th>
                      <th className="py-3 px-4 text-right">Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(uploadResults.flagged_reviews || []).map((rev, idx) => (
                      <tr 
                        key={idx} 
                        onClick={() => setSelectedReviewIdx(idx)}
                        className={`border-b border-gray-850 hover:bg-gray-800/40 cursor-pointer transition-colors ${
                          selectedReviewIdx === idx ? "bg-gray-800/70 border-l-2 border-accent" : ""
                        }`}
                      >
                        <td className="py-3.5 px-4 text-gray-300 max-w-[300px] truncate">
                          {rev.text}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            rev.prediction === 'Fake' ? "bg-danger/10 text-danger border border-danger/25" : "bg-warning/10 text-warning border border-warning/25"
                          }`}>
                            {rev.prediction}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-white">
                          {Math.round(rev.confidence * 100)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right side: Explanation Panel */}
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-6">
              <h3 className="text-sm font-bold text-white">Attribution Explanation</h3>

              {uploadResults.flagged_reviews && uploadResults.flagged_reviews[selectedReviewIdx] ? (
                (() => {
                  const rev = uploadResults.flagged_reviews[selectedReviewIdx];
                  const exp = rev.explainability || {};
                  const raw = exp.raw_features || {};
                  const imps = exp.feature_importances || {};

                  // Map features to display list
                  const displayFeatures = [
                    { name: 'Duplicate Score', val: raw['Duplicate Score'] ?? 0, imp: imps['Duplicate Score'] ?? 0, format: (v) => `${Math.round(v * 100)}%` },
                    { name: 'Similarity Score', val: raw['Similarity Score'] ?? 0, imp: imps['Similarity Score'] ?? 0, format: (v) => `${Math.round(v * 100)}%` },
                    { name: 'Burst Score', val: raw['Burst Score'] ?? 0, imp: imps['Burst Score'] ?? 0, format: (v) => `${Math.round(v * 100)}%` },
                    { name: 'Campaign Flag', val: raw['Campaign Flag'] ?? "0", imp: imps['Campaign Flag'] ?? 0, format: (v) => v === "1" ? "Active" : "None" },
                    { name: 'Timeline Status', val: raw['Timeline Status'] ?? "Valid", imp: imps['Timeline Status'] ?? 0, format: (v) => String(v) },
                    { name: 'Sentiment', val: raw['Sentiment'] ?? "Neutral", imp: imps['Sentiment'] ?? 0, format: (v) => String(v) },
                    { name: 'Rating', val: raw['Rating'] ?? 5, imp: imps['Rating'] ?? 0, format: (v) => `${v} Stars` },
                    { name: 'Text Content', val: 'N/A', imp: imps['Text Content'] ?? 0, format: () => 'Analyzed' }
                  ];

                  // Formulate business recommendations
                  let recommendations = [];
                  if (parseFloat(raw['Duplicate Score'] || 0) > 0.4) {
                    recommendations.push("High similarity clusters detected. Flag all identical reviews and run a duplicate cleanup task.");
                  }
                  if (parseFloat(raw['Burst Score'] || 0) > 0.6) {
                    recommendations.push("Abnormal burst velocity detected. Pause current marketing campaign tracking and examine IP traffic logs.");
                  }
                  if (String(raw['Campaign Flag']) === "1") {
                    recommendations.push("Coordinated spam flag triggered. Submit an abuse ticket and monitor user account age closely.");
                  }
                  if (raw['Sentiment'] === 'Negative' && parseFloat(raw['Rating'] || 5) <= 2) {
                    recommendations.push("Potential Competitor Attack: Negative sentiment reviews grouped together. Verify purchase credentials of these reviewers.");
                  }
                  if (recommendations.length === 0) {
                    recommendations.push("No immediate operational flags. Keep monitoring normal review rate patterns.");
                  }

                  return (
                    <div className="space-y-6">
                      {/* Review details */}
                      <div className="bg-gray-950 p-4 rounded-2xl border border-gray-850 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-gray-500 uppercase">Review Text</span>
                          <span className="text-[10px] font-bold text-accent">{Math.round(rev.confidence * 100)}% Match</span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed max-h-[120px] overflow-y-auto">
                          "{rev.text}"
                        </p>
                      </div>

                      {/* Feature Importance bars */}
                      <div className="space-y-3.5">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Contributing Features (Global Importance)</span>
                        <div className="space-y-3">
                          {displayFeatures.map((feat, fidx) => (
                            <div key={fidx} className="space-y-1">
                              <div className="flex justify-between text-[11px]">
                                <span className="font-semibold text-gray-300">{feat.name}</span>
                                <span className="text-gray-500 font-mono">
                                  Value: <span className="text-white font-bold">{feat.format(feat.val)}</span>
                                </span>
                              </div>
                              <div className="h-1.5 bg-gray-950 rounded-full overflow-hidden flex">
                                <div 
                                  className="h-full bg-accent rounded-full transition-all" 
                                  style={{ width: `${Math.min(100, Math.round(feat.imp * 250))}%` }}
                                ></div>
                              </div>
                              <span className="text-[9px] text-gray-600 block text-right font-mono">
                                Weight: {Math.round(feat.imp * 100)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Business recommendations */}
                      <div className="space-y-2 pt-2 border-t border-gray-850">
                        <span className="text-[10px] font-bold text-gray-500 uppercase block">Business Action Recommendations</span>
                        <ul className="list-disc list-inside text-xs text-gray-300 space-y-1.5 leading-relaxed">
                          {recommendations.map((rec, ridx) => (
                            <li key={ridx} className="marker:text-accent pl-1">{rec}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="text-center text-xs text-gray-500 py-10">
                  Select a flagged review on the left to see attribution analysis.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
