import React, { useState } from 'react';
import { Search, Bell, Shield } from 'lucide-react';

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

export default function Navbar({ currentPage, activeRole, onNavigate }) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
  };

  // Map role ID to a clean display label
  const roleLabel = {
    'consumer':      'Consumer',
    'business-admin': 'Business Admin',
    'system-admin':  'System Admin',
  }[activeRole] || activeRole;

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

        {/* Role Badge — display only, no switcher */}
        <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 px-3.5 py-1.5 rounded-lg text-sm text-white font-medium shadow-sm">
          <Shield size={14} className="text-accent text-glow-accent" />
          <span className="capitalize">{roleLabel}</span>
        </div>
      </div>
    </header>
  );
}
