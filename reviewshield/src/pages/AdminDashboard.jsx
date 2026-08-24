import React, { useState, useEffect } from 'react';
import { 
  Users, Database, Cloud, Activity, CheckCircle, 
  Trash2, ShieldAlert, Cpu, HardDrive, RefreshCw, Layers, Terminal, Flag, Check, X,
  Star, AlertTriangle, AlertOctagon, ShieldCheck, Bot, Brain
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

  // Report details modal states
  const [selectedReviewId, setSelectedReviewId] = useState(null);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [reviewDetails, setReviewDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const handleOpenDetails = async (reviewId, reportId) => {
    setSelectedReviewId(reviewId);
    setSelectedReportId(reportId);
    setDetailsLoading(true);
    setDetailsError(null);
    setReviewDetails(null);
    setShowDetailsModal(true);
    try {
      const data = await ApiService.getReviewDetails(reviewId, reportId);
      setReviewDetails(data);
    } catch (err) {
      console.error("Failed to fetch review details:", err);
      setDetailsError(err.message || "Review details unavailable");
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedReviewId(null);
    setSelectedReportId(null);
    setReviewDetails(null);
    setDetailsError(null);
  };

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
                      <tr 
                        key={r.ReportID} 
                        onClick={() => handleOpenDetails(r.ReviewID, r.ReportID)}
                        className="border-b border-gray-900 hover:bg-gray-800/40 cursor-pointer transition-colors"
                      >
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
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateReport(r.ReportID, 'Resolved');
                                }}
                                className="px-2.5 py-1 bg-success/10 hover:bg-success/20 text-success text-[10px] font-bold rounded-lg border border-success/20"
                              >
                                Resolve
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateReport(r.ReportID, 'Dismissed');
                                }}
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

      {/* ─── REVIEW REPORT DETAILS MODAL ─── */}
      {showDetailsModal && (
        <div className="fixed inset-0 bg-gray-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col animate-card-in">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-850">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="text-accent" size={18} />
                <div>
                  <h3 className="text-sm font-bold text-white">Suspicious Review Report Audit</h3>
                  <p className="text-[10px] text-gray-500 font-mono mt-0.5">Review #{selectedReviewId} (Report ID: RPT-{selectedReportId})</p>
                </div>
              </div>
              <button 
                onClick={handleCloseDetails}
                className="text-gray-500 hover:text-white hover:bg-gray-800 rounded-xl p-1.5 transition-all"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin">
              {detailsLoading && (
                <div className="flex flex-col items-center justify-center py-16 space-y-4">
                  <RefreshCw className="animate-spin text-accent" size={24} />
                  <span className="text-xs text-gray-500 font-mono">Retrieving review details from MySQL database...</span>
                </div>
              )}

              {detailsError && (
                <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-danger/10 flex items-center justify-center text-danger border border-danger/20">
                    <ShieldAlert size={20} />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white">Review Details Unavailable</h4>
                    <p className="text-xs text-gray-500 max-w-sm">The underlying review details cannot be loaded. It may have been deleted from the database.</p>
                  </div>
                  <button 
                    onClick={handleCloseDetails}
                    className="px-4 py-2 bg-gray-800 hover:bg-gray-750 text-gray-300 font-bold text-xs rounded-xl transition-all"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {!detailsLoading && !detailsError && reviewDetails && (
                <div className="space-y-6">
                  {/* Verdict & Threat Analysis Banner */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Verdict */}
                    <div className="bg-gray-950/40 border border-gray-850 p-4 rounded-2xl flex flex-col justify-between">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Verdict</span>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          reviewDetails.Verdict === 'Fake' ? 'bg-danger/10 text-danger border-danger/20' :
                          reviewDetails.Verdict === 'Suspicious' ? 'bg-warning/10 text-warning border-warning/20' :
                          'bg-success/10 text-success border-success/20'
                        }`}>
                          {reviewDetails.Verdict}
                        </span>
                      </div>
                    </div>

                    {/* Threat / Risk Level */}
                    <div className="bg-gray-950/40 border border-gray-850 p-4 rounded-2xl flex flex-col justify-between">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Risk Level</span>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          reviewDetails.RiskLevel === 'High' ? 'bg-danger/10 text-danger border-danger/20' :
                          reviewDetails.RiskLevel === 'Medium' ? 'bg-warning/10 text-warning border-warning/20' :
                          'bg-success/10 text-success border-success/20'
                        }`}>
                          {reviewDetails.RiskLevel}
                        </span>
                      </div>
                    </div>

                    {/* Sentiment */}
                    <div className="bg-gray-950/40 border border-gray-850 p-4 rounded-2xl flex flex-col justify-between">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Linguistic Sentiment</span>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          reviewDetails.Sentiment === 'Negative' ? 'bg-danger/10 text-danger border-danger/20' :
                          reviewDetails.Sentiment === 'Positive' ? 'bg-success/10 text-success border-success/20' :
                          'bg-gray-800 text-gray-400 border-gray-700'
                        }`}>
                          {reviewDetails.Sentiment}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ML Confidence & Trust Level */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-gray-950/40 border border-gray-850 p-4 rounded-2xl space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-400 font-semibold flex items-center gap-1.5">
                          <Bot size={13} className="text-accent" />
                          Classifier Confidence
                        </span>
                        <span className="text-white font-mono font-bold">{Math.round(reviewDetails.ConfidenceScore * 100)}%</span>
                      </div>
                      <div className="h-2 bg-gray-900 rounded-full overflow-hidden">
                        <div className="h-full bg-accent" style={{ width: `${reviewDetails.ConfidenceScore * 100}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-gray-950/40 border border-gray-850 p-4 rounded-2xl space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-400 font-semibold flex items-center gap-1.5">
                          <Brain size={13} className="text-primary-light" />
                          Authenticity Trust Score
                        </span>
                        <span className="text-white font-mono font-bold">{reviewDetails.TrustScore}%</span>
                      </div>
                      <div className="h-2 bg-gray-900 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-light" style={{ width: `${reviewDetails.TrustScore}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Product Metadata */}
                  <div className="bg-gray-950/40 border border-gray-850 p-4 rounded-2xl space-y-3">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Product Context</span>
                    <div className="flex flex-wrap gap-4 text-xs">
                      <div>
                        <span className="text-gray-500 block">Product Name</span>
                        <span className="text-white font-bold">{reviewDetails.ProductName}</span>
                      </div>
                      <div className="border-l border-gray-850 pl-4">
                        <span className="text-gray-500 block">Category</span>
                        <span className="px-2 py-0.5 rounded bg-gray-800 text-gray-300 font-medium text-[10px] inline-block mt-0.5">
                          {reviewDetails.Category}
                        </span>
                      </div>
                      <div className="border-l border-gray-850 pl-4">
                        <span className="text-gray-500 block">Consumer Rating</span>
                        <div className="flex items-center gap-1 mt-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              size={11} 
                              fill={i < Math.round(reviewDetails.Rating) ? '#F59E0B' : 'none'} 
                              className={i < Math.round(reviewDetails.Rating) ? 'text-warning' : 'text-gray-700'} 
                            />
                          ))}
                          <span className="text-white font-mono font-bold text-[10px] ml-1">{reviewDetails.Rating}.0 / 5.0</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Rating Consistency Box */}
                  <div className={`p-4 rounded-2xl border ${
                    reviewDetails.RatingMismatch 
                      ? 'bg-warning/5 border-warning/20 text-warning' 
                      : 'bg-success/5 border-success/20 text-success'
                  } flex gap-3 text-xs`}>
                    {reviewDetails.RatingMismatch ? (
                      <AlertTriangle size={16} className="shrink-0 text-warning" />
                    ) : (
                      <CheckCircle size={16} className="shrink-0 text-success" />
                    )}
                    <div>
                      <span className="font-bold block mb-0.5">
                        {reviewDetails.RatingMismatch ? 'Rating-Sentiment Mismatch Alert' : 'Rating Consistency Analysis'}
                      </span>
                      <p className="text-gray-400 font-sans leading-relaxed">{reviewDetails.MismatchText}</p>
                    </div>
                  </div>

                  {/* Review Text */}
                  <div className="space-y-2">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Full Review Text</span>
                    <blockquote className="p-4 bg-gray-950/60 border border-gray-850 rounded-2xl text-xs italic text-gray-300 font-sans leading-relaxed border-l-4 border-l-accent">
                      "{reviewDetails.ReviewText}"
                    </blockquote>
                  </div>

                  {/* Report Details */}
                  <div className="bg-gray-950/30 border border-gray-850 p-4 rounded-2xl space-y-3.5">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Report Log Heuristics</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-gray-500 block">Reported By</span>
                        <span className="text-white font-bold">{reviewDetails.ReportedBy}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block">Report Status</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold inline-block mt-0.5 ${
                          reviewDetails.ReportStatus === 'Resolved' ? 'bg-success/10 text-success border border-success/20' :
                          reviewDetails.ReportStatus === 'Dismissed' ? 'bg-gray-800 text-gray-400' : 'bg-warning/10 text-warning border border-warning/20'
                        }`}>
                          {reviewDetails.ReportStatus}
                        </span>
                      </div>
                      <div className="sm:col-span-2 border-t border-gray-850/50 pt-2.5">
                        <span className="text-gray-500 block mb-0.5">Report / Flag Reason</span>
                        <p className="text-gray-300 leading-relaxed font-sans">{reviewDetails.ReportReason}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-850 flex justify-end">
              <button 
                onClick={handleCloseDetails}
                className="px-5 py-2.5 bg-gray-800 hover:bg-gray-750 text-gray-300 font-bold text-xs rounded-xl transition-all shadow-md"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
