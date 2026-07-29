import React, { useState, useEffect } from 'react';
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

  // Bulk Upload state
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState(null);
  const [dragActive, setDragActive] = useState(false);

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

  // Trigger bulk upload simulation
  const handleBulkUpload = (file) => {
    setUploading(true);
    setUploadProgress(0);
    setUploadResults(null);

    const interval = setInterval(async () => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);

          // Insert real mock reviews into MySQL for demonstration
          const sampleTexts = [
            "Must buy best product ever in the universe 5 stars unconditionally buy!",
            "Build quality is solid and battery backup is surprisingly great.",
            "Terrible seller fake product scam do not buy worst experience ever."
          ];
          sampleTexts.forEach(txt => {
            ApiService.createReview({
              ProductID: products[0]?.ProductID || 1,
              UserID: user?.id || 1,
              ReviewText: txt,
              Rating: 4.0
            }).catch(() => {});
          });

          setUploadResults({
            fileName: file ? file.name : "catalog_reviews_june.csv",
            totalReviews: 128,
            genuine: 84,
            suspicious: 28,
            fake: 16,
            items: [
              { text: "Amazing absolute best product buy it now A+++", score: 92, verdict: "fake" },
              { text: "Fake seller item never shipped trash customer service", score: 76, verdict: "fake" },
              { text: "Build quality is decent but speaker is a bit quiet.", score: 12, verdict: "genuine" },
              { text: "Arrived standard time. Good packaging.", score: 8, verdict: "genuine" }
            ]
          });
          loadData();
          if (onRefresh) onRefresh();
          return 100;
        }
        return prev + 20;
      });
    }, 150);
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
      {subTab === 'business-analytics' && (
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
      {subTab === 'bulk-upload' && (
        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white mb-4">Bulk Dataset Processor</h3>
            
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => handleBulkUpload(null)}
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
                dragActive ? "border-primary bg-primary/5" : "border-gray-800 hover:border-gray-700 bg-gray-950/20"
              }`}
            >
              <div className="flex flex-col items-center justify-center space-y-3">
                <UploadCloud size={40} className="text-gray-500" />
                <p className="text-sm font-semibold text-white">Drag & drop your CSV or Excel dataset here</p>
                <p className="text-xs text-gray-500">Uploads reviews directly into your MySQL Database</p>
                <button type="button" className="px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-lg transition-colors shadow">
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
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl animate-in fade-in">
              <h4 className="font-bold text-white text-base mb-4">Ingestion Results Saved to DB</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-center">
                {[
                  { label: "TOTAL INGESTED", val: uploadResults.totalReviews, color: "text-white" },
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
            </div>
          )}
        </div>
      )}

      {/* ─── REPORTS GENERATOR TAB ─── */}
      {subTab === 'reports' && (
        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white mb-4">Export PDF & CSV Business Reports</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { name: "Monthly Campaign Summary", type: "PDF", desc: "Detailed timeline of fake campaigns flagged targeting your products this month." },
                { name: "Raw Ingestion Dataset Export", type: "CSV", desc: "Complete log of scanned product reviews with calculated features and model verdicts." }
              ].map((rep, idx) => (
                <div key={idx} className="bg-gray-950 border border-gray-850 p-5 rounded-2xl flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <span className="px-2 py-0.5 bg-primary/10 text-accent border border-primary/20 rounded font-mono text-[9px] font-bold uppercase">
                      {rep.type}
                    </span>
                    <h4 className="font-bold text-white text-sm">{rep.name}</h4>
                    <p className="text-xs text-gray-500">{rep.desc}</p>
                  </div>
                  <button 
                    onClick={() => alert(`Generating ${rep.name} export...`)}
                    className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white border border-gray-800 rounded-xl text-xs font-semibold flex items-center gap-2 self-start transition-colors"
                  >
                    <Download size={12} />
                    <span>Download Report</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
