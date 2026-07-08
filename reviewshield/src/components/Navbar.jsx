import React, { useState } from 'react';
import { Search, Bell, Shield, Laptop, User, CheckCircle2 } from 'lucide-react';

const PAGE_TITLES = {
  landing: "Landing Page",
  dashboard: "Overview Dashboard",
  checker: "Review Authenticity Checker",
  analyzer: "Product URL Analyzer",
  history: "Scan History",
  nlp: "Natural Language Processing (NLP) Analytics",
  "ai-detect": "AI Generated Content Detection",
  explainable: "Explainable AI (XAI) Dashboard",
  gnn: "Graph Neural Networks (GNN) Network View",
  clusters: "Graph Cluster Analysis",
  "business-analytics": "Business Portfolio Analytics",
  "bulk-upload": "Bulk Upload Processing Module",
  reports: "Reports & Data Exports",
  "admin-users": "User Administration Panel",
  "admin-datasets": "Dataset Versioning & Management",
  "admin-cloud": "Cloud Resource & Model Monitoring",
  login: "System Authentication"
};

export default function Navbar({ currentPage, activeRole, onRoleChange, onNavigate }) {
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const roles = [
    { id: 'consumer', label: 'Consumer', desc: 'Verify individual reviews & products' },
    { id: 'business-admin', label: 'Business Admin', desc: 'Bulk analysis, stats & catalogs' },
    { id: 'system-admin', label: 'System Admin', desc: 'Model drift, datasets & cloud logs' }
  ];

  const handleRoleSelect = (roleId) => {
    onRoleChange(roleId);
    setShowRoleMenu(false);
    // Auto-navigate to appropriate starting page for role
    if (roleId === 'consumer') {
      onNavigate('dashboard');
    } else if (roleId === 'business-admin') {
      onNavigate('business-analytics');
    } else if (roleId === 'system-admin') {
      onNavigate('admin-cloud');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    // In a mock demo, search doesn't do much, but we could trigger feedback
  };

  return (
    <header className="h-16 border-b border-gray-800 bg-gray-950/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30 text-gray-300">
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-white tracking-tight">
          {PAGE_TITLES[currentPage] || "ReviewShield Portal"}
        </h2>
      </div>

      {/* Center/Right Items */}
      <div className="flex items-center gap-6">
        {/* Mock Search */}
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
          <span className="absolute left-3 top-2.5 text-gray-500">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search reviews or products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-4 py-1.5 text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-primary/50 w-64"
          />
        </form>

        {/* API Latency Indicator */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-gray-900/60 rounded-full border border-gray-800/80">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs font-mono text-gray-400">API: 148ms</span>
        </div>

        {/* Notifications */}
        <button className="relative text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-900 transition-colors">
          <Bell size={18} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full"></span>
        </button>

        {/* Role Switcher Selector */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2 bg-gray-900 border border-gray-800 hover:border-gray-700 px-3.5 py-1.5 rounded-lg text-sm transition-all text-white font-medium shadow-sm"
          >
            <Shield size={14} className="text-accent text-glow-accent" />
            <span className="capitalize">{activeRole.replace('-', ' ')}</span>
            <span className="text-[10px] text-gray-500">▼</span>
          </button>

          {showRoleMenu && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowRoleMenu(false)}
              ></div>
              <div className="absolute right-0 mt-2 w-72 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-2 border-b border-gray-800 mb-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                    Switch Sandbox Role
                  </span>
                  <span className="text-xs text-gray-400">Test different user perspectives</span>
                </div>
                <div className="space-y-1">
                  {roles.map((r) => {
                    const isSelected = activeRole === r.id;
                    return (
                      <button
                        key={r.id}
                        onClick={() => handleRoleSelect(r.id)}
                        className={`w-full text-left p-2.5 rounded-lg flex items-start gap-3 transition-colors ${
                          isSelected 
                            ? "bg-primary/10 border border-primary/25" 
                            : "hover:bg-gray-800/60"
                        }`}
                      >
                        <div className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center border ${
                          isSelected ? "border-primary bg-primary text-white" : "border-gray-700"
                        }`}>
                          {isSelected && <CheckCircle2 size={10} />}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white capitalize leading-none">
                            {r.label}
                          </p>
                          <span className="text-[10px] text-gray-500 mt-1 block">
                            {r.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
