import React, { useState, useEffect } from 'react';
import { 
  Users, Database, Cloud, Activity, CheckCircle, 
  Trash2, ShieldAlert, Cpu, HardDrive, RefreshCw, Layers, Terminal, Flag, Check, X
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { ApiService } from '../services/api';
import { MockDataService } from '../services/MockDataService';

export default function AdminDashboard({ activeSubTab }) {
  const subTab = activeSubTab || 'admin-cloud';

  const { cloudLatency, modelMetrics, auditLogs, modelHistory } = MockDataService.getAdminMonitoringData();

  // MySQL state
  const [usersList, setUsersList] = useState([]);
  const [reportsList, setReportsList] = useState([]);
  const [overviewStats, setOverviewStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [uData, rData, oData] = await Promise.all([
        ApiService.getUsers(),
        ApiService.getReports(),
        ApiService.getAdminOverview()
      ]);
      setUsersList(uData);
      setReportsList(rData);
      setOverviewStats(oData);
    } catch (err) {
      console.error('Failed to load admin data from MySQL:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const toggleUserStatus = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      await ApiService.updateUser(userId, { Status: nextStatus });
      loadAdminData();
    } catch (err) {
      console.error('Failed to update user status in MySQL:', err);
    }
  };

  const deleteUserRecord = async (userId) => {
    try {
      await ApiService.deleteUser(userId);
      loadAdminData();
    } catch (err) {
      console.error('Failed to delete user from MySQL:', err);
    }
  };

  const updateReport = async (reportId, status) => {
    try {
      await ApiService.updateReportStatus(reportId, status);
      loadAdminData();
    } catch (err) {
      console.error('Failed to update report status:', err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* ─── CLOUD MONITORING SUB-TAB ─── */}
      {subTab === 'admin-cloud' && (
        <div className="space-y-6">
          {/* Hardware & System indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Registered Users (MySQL)", val: overviewStats?.totalUsers ?? usersList.length, sub: "Role-Based Auth Active", color: "#4F46E5", icon: Users },
              { label: "Catalog Products", val: overviewStats?.totalProducts ?? 2, sub: "Flask SQLAlchemy ORM", color: "#06B6D4", icon: Database },
              { label: "Reviews Evaluated", val: overviewStats?.totalReviews ?? 4, sub: `${overviewStats?.fakeReviews ?? 2} Flagged Fake`, color: "#10B981", icon: HardDrive },
              { label: "Pending Consumer Reports", val: overviewStats?.pendingReports ?? reportsList.filter(r => r.Status === 'Pending').length, sub: "Needs Review", color: "#EF4444", icon: Flag }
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

          {/* User Reports Queue section */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-gray-850 pb-3">
              <div className="flex items-center gap-2">
                <Flag size={16} className="text-danger" />
                <h3 className="text-sm font-bold text-white">Consumer Suspicious Review Reports</h3>
              </div>
              <span className="text-[10px] text-gray-500 font-mono">{reportsList.length} Total Reports</span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-850 bg-gray-950/40">
              <table className="w-full text-left text-xs text-gray-400 border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-950">
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Report ID</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Review ID</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Reported By</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Reason</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Status</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px] text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reportsList.length > 0 ? (
                    reportsList.map((r) => (
                      <tr key={r.ReportID} className="border-b border-gray-900 hover:bg-gray-900/30">
                        <td className="p-4 font-bold font-mono text-accent">RPT-{r.ReportID}</td>
                        <td className="p-4 font-bold text-white">Review #{r.ReviewID}</td>
                        <td className="p-4">{r.ReporterName || `User #${r.ReportedBy}`}</td>
                        <td className="p-4 text-gray-300 truncate max-w-xs">{r.Reason}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            r.Status === 'Resolved' ? 'bg-success/10 text-success border border-success/20' :
                            r.Status === 'Dismissed' ? 'bg-gray-800 text-gray-400' : 'bg-warning/10 text-warning border border-warning/20'
                          }`}>
                            {r.Status}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-1">
                          {r.Status === 'Pending' && (
                            <>
                              <button
                                onClick={() => updateReport(r.ReportID, 'Resolved')}
                                className="px-2.5 py-1 bg-success/10 hover:bg-success/20 text-success text-[10px] font-bold rounded-lg border border-success/20"
                              >
                                Resolve
                              </button>
                              <button
                                onClick={() => updateReport(r.ReportID, 'Dismissed')}
                                className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-400 text-[10px] font-bold rounded-lg"
                              >
                                Dismiss
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-gray-600">
                        No reports logged in database.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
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
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-850 bg-gray-950/40">
              <table className="w-full text-left text-xs text-gray-400 border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-950">
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Dataset Filename</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Target Algorithm</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Corpus Size</th>
                    <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Accuracy Target</th>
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
          <div className="border-b border-gray-850 pb-4 mb-6 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-white">MySQL Registered User Directory</h3>
              <p className="text-xs text-gray-500 mt-1">Manage platform accounts, roles, and status flags directly in database</p>
            </div>
            <button
              onClick={loadAdminData}
              className="p-2 bg-gray-950 border border-gray-800 hover:border-gray-700 text-gray-300 rounded-xl transition-all"
              title="Refresh User List"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </button>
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
                  <tr key={u.UserID} className="border-b border-gray-900 hover:bg-gray-900/30 transition-colors">
                    <td className="p-4 font-mono font-bold text-accent">USR-{u.UserID}</td>
                    <td className="p-4 font-bold text-white">{u.FullName}</td>
                    <td className="p-4 font-mono">{u.Email}</td>
                    <td className="p-4 capitalize">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        u.Role === 'system-admin' 
                          ? "bg-danger/10 text-danger border border-danger/20" 
                          : u.Role === 'business-admin' 
                          ? "bg-primary/10 text-accent border border-primary/20" 
                          : "bg-gray-800/40 text-gray-300 border border-gray-700"
                      }`}>
                        {(u.Role || 'consumer').replace('-', ' ')}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        u.Status === 'Active' 
                          ? "bg-success/10 text-success border-success/20" 
                          : "bg-danger/10 text-danger border-danger/20"
                      }`}>
                        {u.Status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button 
                        onClick={() => toggleUserStatus(u.UserID, u.Status)}
                        className={`px-3 py-1 rounded text-[10px] font-bold border ${
                          u.Status === 'Active'
                            ? "bg-warning/10 text-warning border-warning/20 hover:bg-warning/25"
                            : "bg-success/10 text-success border-success/20 hover:bg-success/25"
                        }`}
                      >
                        {u.Status === 'Active' ? "Suspend" : "Activate"}
                      </button>
                      <button 
                        onClick={() => deleteUserRecord(u.UserID)}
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
