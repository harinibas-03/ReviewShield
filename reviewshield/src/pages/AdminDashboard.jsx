import React, { useState } from 'react';
import { 
  Users, Database, Cloud, Activity, CheckCircle, 
  Trash2, ShieldAlert, Cpu, HardDrive, RefreshCw, Layers, Terminal
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { MockDataService } from '../services/MockDataService';

export default function AdminDashboard({ activeSubTab }) {
  const subTab = activeSubTab || 'admin-cloud';

  const { cloudLatency, modelMetrics, auditLogs, modelHistory } = MockDataService.getAdminMonitoringData();

  // Mock User Database state for management
  const [usersList, setUsersList] = useState([
    { id: "U-101", name: "Rahul Sharma", email: "rahul@example.com", role: "consumer", status: "active" },
    { id: "U-102", name: "David Miller", email: "david@brandguard.com", role: "business-admin", status: "active" },
    { id: "U-103", name: "Elena Petrova", email: "elena@reviewshield.ai", role: "system-admin", status: "active" },
    { id: "U-104", name: "Bot Hunter", email: "bothunter@sandbox.org", role: "business-admin", status: "inactive" },
    { id: "U-105", name: "Karan Patel", email: "karan@shopping.in", role: "consumer", status: "active" }
  ]);

  const toggleUserStatus = (userId) => {
    setUsersList(prev => prev.map(u => 
      u.id === userId 
        ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } 
        : u
    ));
  };

  const deleteUser = (userId) => {
    setUsersList(prev => prev.filter(u => u.id !== userId));
  };

  return (
    <div className="space-y-6">
      
      {/* ─── CLOUD MONITORING SUB-TAB ─── */}
      {subTab === 'admin-cloud' && (
        <div className="space-y-6">
          {/* Hardware indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Ingestion API Throughput", val: "4,821 req/hr", sub: "Capacity: 15,000", color: "#4F46E5", icon: Activity },
              { label: "AWS Lambda Avg Latency", val: "148 ms", sub: "P95 Spike: 312ms", color: "#06B6D4", icon: Cpu },
              { label: "PostgreSQL DB Size", val: "42.1 GB", sub: "Storage: 21.0% used", color: "#10B981", icon: HardDrive },
              { label: "Infrastructure State", val: "Active (6 Nodes)", sub: "Uptime: 99.98%", color: "#F59E0B", icon: Cloud }
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={idx} 
                  className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex flex-col justify-between shadow-md"
                  style={{ borderLeft: `3px solid ${stat.color}` }}
                >
                  <div className="flex justify-between items-center text-gray-500">
                    <span className="text-[10px] font-bold uppercase tracking-wider">{stat.label}</span>
                    <Icon size={14} style={{ color: stat.color }} />
                  </div>
                  <div className="mt-2.5">
                    <span className="text-xl font-bold text-white font-mono">{stat.val}</span>
                    <p className="text-[10px] text-gray-400 mt-1 font-mono">{stat.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Infrastructure Graphs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Request Load */}
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-4">API Node Request Volume (24h)</h3>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={cloudLatency}>
                    <defs>
                      <linearGradient id="colorReq" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="time" stroke="#6b7280" tickLine={false} />
                    <YAxis stroke="#6b7280" tickLine={false} />
                    <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151' }} />
                    <Area type="monotone" dataKey="requests" stroke="#06B6D4" fillOpacity={1} fill="url(#colorReq)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Latency line */}
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-4">PostgreSQL Node Response Latency (ms)</h3>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cloudLatency}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="time" stroke="#6b7280" tickLine={false} />
                    <YAxis stroke="#6b7280" tickLine={false} />
                    <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151' }} />
                    <Line type="monotone" dataKey="latency" stroke="#4F46E5" strokeWidth={2} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Model Monitor Dials */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white mb-4">Real-time GNN / BERT Model Diagnostics</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {modelMetrics.map((met, idx) => (
                <div key={idx} className="bg-gray-950 p-4 rounded-2xl border border-gray-850 text-center">
                  <span className="text-[10px] text-gray-500 font-mono font-bold block">{met.metric}</span>
                  <p className="text-2xl font-extrabold text-success mt-1.5 font-mono">{met.value}%</p>
                  <span className="text-[9px] text-gray-500 font-mono mt-1 block">Status: Stable</span>
                </div>
              ))}
            </div>
          </div>

          {/* Audit log terminal */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-850 pb-3">
              <Terminal size={16} className="text-accent" />
              <h3 className="text-sm font-bold text-white">System Audit & Ingestion Stream Terminal</h3>
            </div>
            
            <div className="bg-gray-950 rounded-2xl border border-gray-850 p-4 font-mono text-[11px] text-gray-400 max-h-48 overflow-y-auto space-y-2.5 scrollbar-thin">
              {auditLogs.map((log) => {
                const isErr = log.status === 'blocked';
                const isWarn = log.status === 'warning';
                return (
                  <div key={log.id} className="flex gap-2">
                    <span className="text-gray-650 shrink-0 font-semibold">[{log.timestamp}]</span>
                    <span className={`shrink-0 font-bold ${
                      isErr ? "text-danger" : isWarn ? "text-warning" : "text-success"
                    }`}>
                      {log.status.toUpperCase()}
                    </span>
                    <span className="text-gray-300">
                      User <span className="text-accent font-semibold">{log.user}</span> triggered: {log.action}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ─── DATASET MANAGEMENT SUB-TAB ─── */}
      {subTab === 'admin-datasets' && (
        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
            <div className="flex justify-between items-center border-b border-gray-850 pb-4 mb-6">
              <div>
                <h3 className="text-sm font-bold text-white">ML Training Labeled Datasets</h3>
                <p className="text-xs text-gray-500 mt-1">Manage corpus vectors for classifier retraining pipelines</p>
              </div>
              <button 
                onClick={() => alert(' रिट्रीविंग dataset upload portal...')}
                className="px-4 py-2 bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl transition-colors shadow"
              >
                Upload Labeled Corpus
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-850 bg-gray-950/40">
              <table className="w-full text-left text-xs text-gray-400 border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-950">
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Dataset Filename</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Target Algorithm</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Corpus Size</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Accuracy Target</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Build Date</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {modelHistory.map((m) => (
                    <tr key={m.version} className="border-b border-gray-900 hover:bg-gray-900/30 transition-colors">
                      <td className="p-4 font-bold text-white flex items-center gap-2">
                        <Database size={12} className="text-accent" />
                        <span>{m.algo.split(" ")[0].toLowerCase()}_corpus_{m.version}.csv</span>
                      </td>
                      <td className="p-4">{m.algo}</td>
                      <td className="p-4 font-mono font-semibold text-white">{m.size} records</td>
                      <td className="p-4 font-mono font-bold text-success">{m.acc}</td>
                      <td className="p-4 font-mono text-gray-500">{m.date}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                          m.status === 'active' 
                            ? "bg-success/10 text-success border-success/20" 
                            : "bg-gray-800/40 text-gray-500 border-gray-800"
                        }`}>
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── USER MANAGEMENT SUB-TAB ─── */}
      {subTab === 'admin-users' && (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
          <div className="border-b border-gray-850 pb-4 mb-6">
            <h3 className="text-sm font-bold text-white">Platform Sandbox User Directory</h3>
            <p className="text-xs text-gray-500 mt-1">Manage sandbox account permissions, roles, and API statuses</p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-850 bg-gray-950/40">
            <table className="w-full text-left text-xs text-gray-400 border-collapse">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-950">
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">User ID</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">User Profile</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Email Address</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Authorization Role</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Platform State</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px] text-right">Directory Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map((u) => (
                  <tr key={u.id} className="border-b border-gray-900 hover:bg-gray-900/30 transition-colors">
                    <td className="p-4 font-mono font-bold text-accent">{u.id}</td>
                    <td className="p-4 font-bold text-white">{u.name}</td>
                    <td className="p-4 font-mono">{u.email}</td>
                    <td className="p-4 capitalize">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        u.role === 'system-admin' 
                          ? "bg-danger/10 text-danger border border-danger/20" 
                          : u.role === 'business-admin' 
                          ? "bg-primary/10 text-accent border border-primary/20" 
                          : "bg-gray-800/40 text-gray-300 border border-gray-700"
                      }`}>
                        {u.role.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        u.status === 'active' 
                          ? "bg-success/10 text-success border-success/20" 
                          : "bg-gray-800/40 text-gray-500 border-gray-800"
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button 
                        onClick={() => toggleUserStatus(u.id)}
                        className={`px-3 py-1 rounded text-[10px] font-bold border ${
                          u.status === 'active'
                            ? "bg-warning/10 text-warning border-warning/20 hover:bg-warning/25"
                            : "bg-success/10 text-success border-success/20 hover:bg-success/25"
                        }`}
                      >
                        {u.status === 'active' ? "Deactivate" : "Activate"}
                      </button>
                      <button 
                        onClick={() => deleteUser(u.id)}
                        className="p-1 text-gray-500 hover:text-danger rounded hover:bg-gray-850 transition-colors inline-block"
                        title="Remove User Record"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
