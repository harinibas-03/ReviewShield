import React from 'react';
import { 
  LayoutDashboard, Search, Globe, History, BrainCircuit, Cpu, 
  Info, Network, TrendingUp, UploadCloud, FileSpreadsheet, 
  Users, Database, Cloud, ShieldCheck, LogOut
} from 'lucide-react';
import { isPageAllowed } from '../rbac';

// Full menu definition — items are filtered per role at render time
const MENU_SECTIONS = [
  {
    title: "Dashboard",
    items: [
      { id: "dashboard", label: "Overview", icon: LayoutDashboard }
    ]
  },
  {
    title: "Consumer Tools",
    items: [
      { id: "checker", label: "Review Checker", icon: Search },
      { id: "analyzer", label: "Product Analyzer", icon: Globe },
      { id: "history", label: "Review History", icon: History }
    ]
  },
  {
    title: "AI & NLP",
    items: [
      { id: "nlp", label: "NLP Analytics", icon: BrainCircuit },
      { id: "ai-detect", label: "AI Review Detection", icon: Cpu },
      { id: "explainable", label: "Explainable AI", icon: Info }
    ]
  },
  {
    title: "Graph Intelligence",
    items: [
      { id: "gnn", label: "GNN Network View", icon: Network }
    ]
  },
  {
    title: "Business",
    items: [
      { id: "business-analytics", label: "Analytics", icon: TrendingUp },
      { id: "bulk-upload", label: "Bulk Upload", icon: UploadCloud },
      { id: "reports", label: "Reports", icon: FileSpreadsheet }
    ]
  },
  {
    title: "Admin Portal",
    items: [
      { id: "admin-users", label: "User Management", icon: Users },
      { id: "admin-datasets", label: "Dataset Management", icon: Database },
      { id: "admin-cloud", label: "Cloud Monitoring", icon: Cloud }
    ]
  }
];

export default function Sidebar({ currentPage, onNavigate, user, onLogout }) {
  const userRole = user?.role || '';

  // Filter sections so only allowed pages for this role are shown.
  // Sections with no visible items are hidden entirely.
  const visibleSections = MENU_SECTIONS
    .map(section => ({
      ...section,
      items: section.items.filter(item => isPageAllowed(userRole, item.id))
    }))
    .filter(section => section.items.length > 0);

  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col h-screen fixed left-0 top-0 z-40 text-gray-300">
      {/* Brand Header */}
      <div className="p-5 border-b border-gray-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white shadow-lg shadow-primary/25">
          <ShieldCheck size={22} className="text-glow-accent" />
        </div>
        <div>
          <h1 className="font-bold text-white text-base tracking-tight leading-tight">ReviewShield</h1>
          <span className="text-[10px] text-accent font-mono tracking-wider font-semibold uppercase">FakeGuard Engine</span>
        </div>
      </div>

      {/* Nav Menu — only role-permitted items rendered */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin">
        {visibleSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            <h2 className="px-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              {section.title}
            </h2>
            <div className="space-y-[2px]">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 text-left ${
                      isActive 
                        ? "bg-primary/15 text-white border-l-2 border-primary font-semibold" 
                        : "hover:bg-gray-800 hover:text-gray-100 text-gray-400"
                    }`}
                  >
                    <Icon size={16} className={isActive ? "text-accent" : ""} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Profile */}
      <div className="p-4 border-t border-gray-800 flex items-center justify-between bg-gray-950/40">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center text-white font-bold text-sm shrink-0 uppercase">
            {user ? user.name.slice(0, 2) : "GU"}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">{user ? user.name : "Guest User"}</p>
            <span className="text-[10px] text-gray-500 font-mono capitalize truncate block">
              {user ? user.role.replace('-', ' ') : "Consumer"}
            </span>
          </div>
        </div>
        <button 
          onClick={onLogout} 
          className="text-gray-500 hover:text-danger p-1.5 rounded-lg hover:bg-gray-800/60 transition-colors"
          title="Sign Out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
