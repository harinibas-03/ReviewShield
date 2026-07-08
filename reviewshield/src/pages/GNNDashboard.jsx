import React, { useState } from 'react';
import GNNGraphViewer from '../components/GNNGraphViewer';
import { MockDataService } from '../services/MockDataService';
import { Network, Activity, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function GNNDashboard({ activeSubTab }) {
  const subTab = activeSubTab || 'gnn'; // 'gnn' | 'clusters'
  const graphData = MockDataService.getGNNGraphData();

  return (
    <div className="space-y-6">
      {/* ─── MAIN GNN GRAPH VIEW SUB-TAB ─── */}
      {subTab === 'gnn' && (
        <div className="space-y-6">
          {/* GNN Network Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Network Nodes", val: "18", icon: Network, color: "#4F46E5" },
              { label: "Bot Cluster Nodes", val: "5", icon: ShieldAlert, color: "#EF4444" },
              { label: "Suspicious Nodes", val: "3", icon: Activity, color: "#F59E0B" },
              { label: "Genuine Reviewers", val: "5", icon: CheckCircle2, color: "#10B981" },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex flex-col justify-between shadow-md" style={{ borderLeft: `3px solid ${stat.color}` }}>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{stat.label}</span>
                    <Icon size={15} style={{ color: stat.color }} />
                  </div>
                  <span className="text-3xl font-extrabold text-white font-mono mt-2">{stat.val}</span>
                </div>
              );
            })}
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
            <div className="border-b border-gray-800 pb-4 mb-6">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Network size={18} className="text-accent" />
                <span>Relational Graph Neural Network Coordinated Campaign Detector</span>
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Visualizing reviewers (nodes) and their directed targets (edges). Connected networks highlight suspicious writing styles and timing synchronicity.
              </p>
            </div>
            
            {/* Renders GNN force graph component */}
            <GNNGraphViewer graphData={graphData} />
          </div>
        </div>
      )}

      {/* ─── CLUSTER ANALYSIS SUB-TAB ─── */}
      {subTab === 'clusters' && (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="border-b border-gray-850 pb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity size={18} className="text-primary-light" />
              <span>GNN Coordinated Spam Cluster Analytics</span>
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Active coordinated clusters detected using structural modularity algorithms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { id: "CL-01", name: "Cluster Apex-Botnet", size: 5, risk: 94, reason: "Stylistic matching templates; targeted Apex Electronics within 3 minutes.", status: "critical" },
              { id: "CL-02", name: "Cluster Promo-Hunter", size: 3, risk: 52, reason: "Flash deal activity spikes with low textual length variance.", status: "warning" },
              { id: "CL-03", name: "Cluster Organic-Local", size: 5, risk: 8, reason: "Verified account histories, random distribution of target purchases.", status: "normal" }
            ].map((cl, idx) => (
              <div key={idx} className="bg-gray-950 border border-gray-850 p-5 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-bold text-accent">{cl.id}</span>
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border uppercase ${
                    cl.status === 'critical' 
                      ? "bg-danger/10 text-danger border-danger/20"
                      : cl.status === 'warning'
                      ? "bg-warning/10 text-warning border-warning/20"
                      : "bg-success/10 text-success border-success/20"
                  }`}>
                    {cl.status}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{cl.name}</h4>
                  <p className="text-xs text-gray-400 mt-1">{cl.reason}</p>
                </div>
                <div className="flex justify-between items-center text-xs font-mono border-t border-gray-900 pt-3">
                  <span className="text-gray-500">Nodes: {cl.size}</span>
                  <span className={`font-bold ${cl.status === 'critical' ? 'text-danger' : 'text-success'}`}>
                    {cl.risk}% threat
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
