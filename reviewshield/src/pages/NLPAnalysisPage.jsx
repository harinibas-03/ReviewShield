import React, { useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { MockDataService } from '../services/MockDataService';
import { BrainCircuit, Languages, HelpCircle, Layers, Grid } from 'lucide-react';

export default function NLPAnalysisPage() {
  const { wordCloud, languages, topics, reviewsToCompare, similarityMatrix } = MockDataService.getNLPAnalyticsData();
  const [selectedCell, setSelectedCell] = useState(null);

  // Helper for heatmap cell color
  const getHeatmapColor = (val) => {
    if (val === 1.0) return 'bg-primary'; // self
    if (val >= 0.8) return 'bg-danger'; // high similarity (suspicious)
    if (val >= 0.4) return 'bg-warning'; // moderate similarity
    return 'bg-gray-800/40'; // low similarity
  };

  return (
    <div className="space-y-6">
      {/* Similarity & Languages row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* BERT Semantic Similarity Heatmap */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-gray-850 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Grid size={16} className="text-accent" />
              <span>BERT Review Semantic Similarity Matrix</span>
            </h3>
            <span className="text-[10px] text-gray-500 font-mono">Cross-Review Embeddings</span>
          </div>
          <p className="text-xs text-gray-400">
            Evaluating pairwise cosine similarity across reviews. Red cells identify near-identical copy-paste templates indicating coordination.
          </p>

          {/* Heatmap Grid */}
          <div className="grid grid-cols-6 gap-1 bg-gray-950 p-4 rounded-2xl border border-gray-850 overflow-x-auto">
            {/* Headers */}
            <div className="text-[9px] font-bold text-gray-600 font-mono flex items-center justify-center"></div>
            {reviewsToCompare.map((r, i) => (
              <div key={i} className="text-[9px] font-bold text-gray-400 font-mono text-center truncate px-1" title={r}>
                Ref {String.fromCharCode(65 + i)}
              </div>
            ))}

            {/* Matrix Cells */}
            {reviewsToCompare.map((rowRef, rowIndex) => (
              <React.Fragment key={rowIndex}>
                <div className="text-[9px] font-bold text-gray-400 font-mono flex items-center pr-2 truncate" title={rowRef}>
                  Ref {String.fromCharCode(65 + rowIndex)}
                </div>
                {reviewsToCompare.map((colRef, colIndex) => {
                  const item = similarityMatrix.find(m => m.x === `Review ${String.fromCharCode(65 + rowIndex)}` && m.y === `Review ${String.fromCharCode(65 + colIndex)}`) || { value: 0 };
                  const val = item.value;
                  const color = getHeatmapColor(val);
                  return (
                    <div
                      key={colIndex}
                      onMouseEnter={() => setSelectedCell({ x: rowIndex, y: colIndex, val })}
                      onMouseLeave={() => setSelectedCell(null)}
                      className={`aspect-square rounded flex items-center justify-center text-[10px] font-bold font-mono text-white matrix-cell cursor-pointer ${color}`}
                    >
                      {val.toFixed(2)}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>

          {/* Cell Inspection Detail */}
          <div className="p-3 bg-gray-950 border border-gray-850 rounded-xl min-h-[50px] flex items-center justify-center text-center">
            {selectedCell ? (
              <p className="text-xs text-gray-300">
                Similarity index between <span className="font-bold text-accent">Review {String.fromCharCode(65 + selectedCell.x)}</span> &{' '}
                <span className="font-bold text-accent">Review {String.fromCharCode(65 + selectedCell.y)}</span> is{' '}
                <span className={`font-extrabold ${selectedCell.val >= 0.8 ? 'text-danger' : 'text-success'}`}>
                  {(selectedCell.val * 100).toFixed(0)}%
                </span>
                {selectedCell.val >= 0.8 ? " (Critical redundancy threshold breached)" : ""}
              </p>
            ) : (
              <p className="text-xs text-gray-500 italic">Hover over any matrix cell above to view correlation statistics.</p>
            )}
          </div>
        </div>

        {/* Language Detection Pie Chart */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="flex items-center gap-2 border-b border-gray-850 pb-3">
            <Languages size={16} className="text-primary-light" />
            <h3 className="text-sm font-bold text-white">Cross-Platform Language Detection</h3>
          </div>
          
          <div className="h-[200px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={languages}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {languages.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono border-t border-gray-850 pt-4">
            {languages.map((l, idx) => (
              <div key={idx} className="p-2 bg-gray-950 rounded-xl">
                <span className="text-gray-550 block font-bold" style={{ color: l.color }}>{l.name}</span>
                <span className="text-white text-xs font-semibold mt-1 block">{l.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Topics & Phrase Cloud Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* NLP Word Cloud */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-850 pb-3">
            <BrainCircuit size={16} className="text-accent" />
            <h3 className="text-sm font-bold text-white">Repeated Suspicious Phrases</h3>
          </div>
          <p className="text-xs text-gray-400">
            N-gram phrase counts extracted from review texts. Red elements indicate extreme superlatives that correlate highly with bot outputs.
          </p>

          <div className="flex flex-wrap gap-2.5 p-5 bg-gray-950 border border-gray-850 rounded-2xl min-h-[160px] items-center justify-center">
            {wordCloud.map((item, idx) => (
              <span
                key={idx}
                className={`px-3 py-1.5 rounded-full font-bold select-none border transition-all hover:scale-105 duration-100 ${
                  item.isSuspicious 
                    ? "bg-danger/10 text-danger border-danger/20" 
                    : "bg-success/10 text-success border-success/20"
                }`}
                style={{ fontSize: `${Math.min(22, 10 + item.freq / 8)}px` }}
                title={`Frequency: ${item.freq} runs`}
              >
                {item.word}
              </span>
            ))}
          </div>
          
          <div className="flex items-center gap-4 text-[10px] text-gray-500 font-mono pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-danger/10 border border-danger/30 rounded inline-block"></span>
              High-Risk Superlative / Adjective Indicator
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-success/10 border border-success/30 rounded inline-block"></span>
              Standard Verified Descriptor
            </span>
          </div>
        </div>

        {/* Topic modeling matrix */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center gap-2 border-b border-gray-850 pb-3 mb-6">
            <Layers size={16} className="text-primary-light" />
            <h3 className="text-sm font-bold text-white">Topic Modeling Threat Vectors</h3>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-850 bg-gray-950/40">
            <table className="w-full text-left text-xs text-gray-400 border-collapse">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-950">
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Topic Vector</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Review Count</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Genuine</th>
                  <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Coordinated Fake</th>
                </tr>
              </thead>
              <tbody>
                {topics.map((t, idx) => (
                  <tr key={idx} className="border-b border-gray-900 hover:bg-gray-900/30 transition-colors">
                    <td className="p-4 font-bold text-white">{t.topic}</td>
                    <td className="p-4 font-mono font-semibold">{t.count}</td>
                    <td className="p-4 text-success font-semibold font-mono">{t.genuinePct}%</td>
                    <td className="p-4 text-danger font-semibold font-mono">{t.fakePct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
