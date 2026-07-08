import React, { useState } from 'react';
import { 
  TrendingUp, ShieldAlert, CheckCircle2, Percent, Star, 
  UploadCloud, FileText, Download, Filter, RefreshCw, BarChart2
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, 
  BarChart, Bar, Legend, LineChart, Line, PieChart, Pie, Cell 
} from 'recharts';
import { MockDataService } from '../services/MockDataService';

export default function BusinessDashboard({ activeSubTab }) {
  const subTab = activeSubTab || 'business-analytics';

  // Retrieve mock stats
  const { monthlyTrends, productTargets } = MockDataService.getBusinessStats();
  const monitorData = MockDataService.getAdminMonitoringData();

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState("all");

  // Bulk Upload state
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Trigger bulk upload simulation
  const handleBulkUpload = (file) => {
    setUploading(true);
    setUploadProgress(0);
    setUploadResults(null);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          // Generate upload results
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
              { text: "Arrived standard time. Good packaging.", score: 8, verdict: "genuine" },
              { text: "Changed my entire routine outstanding results recommended!", score: 64, verdict: "suspicious" }
            ]
          });
          return 100;
        }
        return prev + 10;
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

  // KPI card helper
  const kpis = [
    { title: "Total Catalog Reviews", val: "1,360", change: "+12.4%", status: "up", color: "#4F46E5" },
    { title: "Fake Reviews Flagged", val: "180", change: "13.2% total", status: "neutral", color: "#EF4444" },
    { title: "Suspicious Postings", val: "290", change: "21.3% total", status: "neutral", color: "#F59E0B" },
    { title: "Genuine Reviews", val: "890", change: "65.5% total", status: "up", color: "#10B981" },
    { title: "Avg Portfolio Trust", val: "78.4%", change: "+2.1% MoM", status: "up", color: "#06B6D4" }
  ];

  // Filters calculation
  const filteredProducts = productTargets.filter(p => {
    return selectedCategory === 'all' || p.category === selectedCategory;
  });

  return (
    <div className="space-y-6">
      {/* ─── BUSINESS ANALYTICS TAB ─── */}
      {subTab === 'business-analytics' && (
        <div className="space-y-6">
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
                  <span className={`text-[10px] font-bold ${
                    kpi.status === 'up' ? "text-success" : kpi.color === '#EF4444' ? "text-danger" : "text-gray-400"
                  }`}>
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
                    <Bar dataKey="genuine" fill="#10B981" stackId="a" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="suspicious" fill="#F59E0B" stackId="a" />
                    <Bar dataKey="fake" fill="#EF4444" stackId="a" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Product Threat Matrix table */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 border-b border-gray-850 pb-4">
              <div>
                <h3 className="text-sm font-bold text-white">Target Assessment By Catalog Product</h3>
                <p className="text-xs text-gray-500 mt-1">Review coordinates grouped by listing entity</p>
              </div>
              
              {/* Category Filter */}
              <div className="flex items-center gap-2">
                <Filter size={14} className="text-gray-500" />
                <select 
                  value={selectedCategory} 
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-gray-950 border border-gray-850 rounded-lg text-xs text-gray-300 px-3 py-1.5 focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Cosmetics">Cosmetics</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-850 bg-gray-950/40">
              <table className="w-full text-left text-xs text-gray-400 border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-950">
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Product Name</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Category</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Total Scans</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Coordinated Fake</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Threat Growth (MoM)</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Severity Badge</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => {
                    const isHighThreat = p.fakeCount / p.totalReviews > 0.25;
                    return (
                      <tr key={p.id} className="border-b border-gray-900 hover:bg-gray-900/30 transition-colors">
                        <td className="p-4 font-bold text-white">{p.name}</td>
                        <td className="p-4">{p.category}</td>
                        <td className="p-4 font-semibold font-mono">{p.totalReviews}</td>
                        <td className="p-4 font-semibold font-mono text-danger">{p.fakeCount}</td>
                        <td className={`p-4 font-semibold font-mono ${p.growthRate > 10 ? 'text-danger' : 'text-success'}`}>
                          {p.growthRate > 0 ? `+${p.growthRate}%` : `${p.growthRate}%`}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                            isHighThreat 
                              ? "bg-danger/10 text-danger border-danger/20" 
                              : "bg-success/10 text-success border-success/20"
                          }`}>
                            {isHighThreat ? "Critical Threat" : "Normal"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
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
            
            {/* Upload Dropzone */}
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
                <p className="text-xs text-gray-500">Supports .csv, .xlsx — Max size 20MB (up to 1,000 rows)</p>
                <button type="button" className="px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-lg transition-colors shadow">
                  Browse Files
                </button>
              </div>
            </div>

            {/* Ingestion Progress */}
            {uploading && (
              <div className="mt-6 p-4 bg-gray-950 rounded-2xl border border-gray-850 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <RefreshCw size={12} className="animate-spin text-accent" />
                    <span>Processing Ingestion Stream...</span>
                  </span>
                  <span className="font-mono text-gray-400">{uploadProgress}%</span>
                </div>
                <div className="h-2 bg-gray-900 rounded-full overflow-hidden">
                  <div className="h-full bg-accent rounded-full transition-all duration-150" style={{ width: `${uploadProgress}%` }}></div>
                </div>
              </div>
            )}
          </div>

          {/* Results Tabulation */}
          {uploadResults && !uploading && (
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row justify-between items-center border-b border-gray-850 pb-4 mb-6">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">Processed Target</span>
                  <h4 className="font-bold text-white text-base mt-0.5">{uploadResults.fileName}</h4>
                </div>
                <button className="px-3 py-1.5 bg-gray-950 border border-gray-800 hover:border-gray-700 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors">
                  <Download size={12} />
                  <span>Download Clean Export</span>
                </button>
              </div>

              {/* Status Counters */}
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

              {/* Ingest table samples */}
              <div className="overflow-x-auto rounded-xl border border-gray-850 bg-gray-950/40">
                <table className="w-full text-left text-xs text-gray-400 border-collapse">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-950">
                      <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Scanned Content</th>
                      <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Authenticity Score</th>
                      <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Verdict Class</th>
                      <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Explanation Indicators</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uploadResults.items.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-900 hover:bg-gray-900/30 transition-colors">
                        <td className="p-4 max-w-xs truncate text-gray-300 italic">"{item.text}"</td>
                        <td className="p-4 font-semibold font-mono text-white">
                          {item.verdict === 'genuine' ? 100 - item.score : item.score}% risk
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                            item.verdict === 'fake' 
                              ? "bg-danger/10 text-danger border-danger/20" 
                              : item.verdict === 'suspicious' 
                              ? "bg-warning/10 text-warning border-warning/20" 
                              : "bg-success/10 text-success border-success/20"
                          }`}>
                            {item.verdict}
                          </span>
                        </td>
                        <td className="p-4 text-[10px] text-gray-500">
                          {item.verdict === 'fake' 
                            ? "Linguistic pattern matches known coordination botnet." 
                            : item.verdict === 'suspicious' 
                            ? "Unusually high adjective/adverb density matched." 
                            : "Verified human complexity patterns confirmed."}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
                { name: "Raw Ingestion Dataset Export", type: "CSV", desc: "Complete log of scanned product reviews with calculated features and model verdicts." },
                { name: "Modularity & GNN Group Report", type: "PDF", desc: "Technical breakdown of coordinated reviewer groups targeting catalog items." }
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
                    onClick={() => alert(`Generating ${rep.name} in progress...`)}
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
