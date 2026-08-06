import React, { useState } from 'react';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { MockDataService } from '../services/MockDataService';
import { 
  BrainCircuit, Languages, Grid, FileText, AlertTriangle, 
  CheckCircle2, Info, Sparkles, BarChart3, ShieldAlert, 
  Cpu, ArrowRight, Layers, Tag, Eye
} from 'lucide-react';

export default function NLPAnalysisPage() {
  const { wordCloud, languages, topics, reviewsToCompare, similarityMatrix } = MockDataService.getNLPAnalyticsData();
  
  // Default selected pair: Review A (0) & Review B (1)
  const [selectedPair, setSelectedPair] = useState({
    rowIdx: 0,
    colIdx: 1,
    val: 0.94,
    rowText: reviewsToCompare[0],
    colText: reviewsToCompare[1]
  });

  const [activeKeywordFilter, setActiveKeywordFilter] = useState('all');

  // Helper for heatmap cell color
  const getHeatmapColor = (val) => {
    if (val === 1.0) return 'bg-primary text-white border-primary/50 shadow-sm shadow-primary/30';
    if (val >= 0.8) return 'bg-danger text-white border-danger/40 shadow-sm shadow-danger/20';
    if (val >= 0.4) return 'bg-warning/80 text-gray-900 font-extrabold border-warning/50';
    return 'bg-gray-900 text-gray-400 border-gray-800 hover:bg-gray-800';
  };

  // Click cell handler
  const handleCellClick = (rowIdx, colIdx, val) => {
    setSelectedPair({
      rowIdx,
      colIdx,
      val,
      rowText: reviewsToCompare[rowIdx],
      colText: reviewsToCompare[colIdx]
    });
  };

  // Common word highlighter
  const renderHighlightedText = (text, otherText) => {
    if (!text || !otherText) return text;
    const words = text.split(/\s+/);
    const otherWordsClean = otherText
      .toLowerCase()
      .split(/\s+/)
      .map(w => w.replace(/[^a-zA-Z0-9]/g, ''))
      .filter(w => w.length > 2);

    return words.map((word, idx) => {
      const cleanWord = word.toLowerCase().replace(/[^a-zA-Z0-9]/g, '');
      const isCommon = cleanWord.length > 2 && otherWordsClean.includes(cleanWord);
      return (
        <span
          key={idx}
          className={
            isCommon
              ? "bg-danger/25 text-danger border border-danger/40 font-bold px-1 py-0.5 rounded mx-0.5 inline-block"
              : "mx-0.5 text-gray-200"
          }
        >
          {word}
        </span>
      );
    });
  };

  // Sentiment Breakdown Mock Data
  const sentimentData = [
    { name: 'Positive', count: 680, percentage: 64, color: '#10B981' },
    { name: 'Neutral', count: 225, percentage: 21, color: '#3B82F6' },
    { name: 'Negative', count: 160, percentage: 15, color: '#EF4444' }
  ];

  // Top Repeated N-Gram Phrases
  const repeatedPhrases = [
    { phrase: "best product ever perfect buy", count: 142, risk: "High Risk", impact: "Copy-Paste Bot Cluster" },
    { phrase: "highly recommend to everyone", count: 98, risk: "Medium Risk", impact: "Generic Praise Template" },
    { phrase: "changed my life completely", count: 76, risk: "High Risk", impact: "Extreme Superlative" },
    { phrase: "fast shipping neat packing", count: 64, risk: "Low Risk", impact: "Standard Service Praise" },
    { phrase: "buy without thinking twice", count: 53, risk: "High Risk", impact: "Coordinated Incentive" }
  ];

  // Filtered word cloud
  const filteredWords = wordCloud.filter(item => {
    if (activeKeywordFilter === 'suspicious') return item.isSuspicious;
    if (activeKeywordFilter === 'normal') return !item.isSuspicious;
    return true;
  });

  return (
    <div className="space-y-6">

      {/* 1. NLP Summary Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Analyzed */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Reviews Analyzed</span>
            <div className="text-2xl font-black text-white font-mono">1,248</div>
            <span className="text-[10px] text-accent font-medium flex items-center gap-1">
              <Sparkles size={12} /> Across 5 E-Commerce Platforms
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
            <FileText size={22} />
          </div>
        </div>

        {/* Avg Similarity */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Avg Similarity Score</span>
            <div className="text-2xl font-black text-warning font-mono">0.42</div>
            <span className="text-[10px] text-gray-400 font-mono">Cosine Vector Distance</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-warning/15 border border-warning/30 flex items-center justify-center text-warning">
            <Grid size={22} />
          </div>
        </div>

        {/* Suspicious Pairs */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Suspicious Pairs</span>
            <div className="text-2xl font-black text-danger font-mono">14 Pairs</div>
            <span className="text-[10px] text-danger font-medium flex items-center gap-1">
              <AlertTriangle size={12} /> &gt; 80% Template Overlap
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-danger/15 border border-danger/30 flex items-center justify-center text-danger">
            <ShieldAlert size={22} />
          </div>
        </div>

        {/* Languages Detected */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Languages Detected</span>
            <div className="text-2xl font-black text-success font-mono">3 Languages</div>
            <span className="text-[10px] text-gray-400 font-mono">EN (82%), HI (12%), KA (6%)</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-success/15 border border-success/30 flex items-center justify-center text-success">
            <Languages size={22} />
          </div>
        </div>

      </div>

      {/* 2. BERT Matrix & Interactive Comparison Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Heatmap Grid + Legend (7 cols) */}
        <div className="lg:col-span-7 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex justify-between items-center border-b border-gray-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Grid size={16} className="text-accent" />
                <span>BERT Review Semantic Similarity Matrix</span>
              </h3>
              <span className="text-[10px] text-gray-500 font-mono">Cross-Review Embeddings</span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Evaluating pairwise cosine similarity using Sentence-Transformers. Click any matrix cell to compare the two reviews side-by-side with common n-grams highlighted.
            </p>
          </div>

          {/* Matrix Grid */}
          <div className="bg-gray-950 p-4 rounded-2xl border border-gray-800 overflow-x-auto space-y-2">
            <div className="grid grid-cols-6 gap-1.5 min-w-[320px]">
              {/* Top empty corner */}
              <div className="text-[9px] font-bold text-gray-600 font-mono flex items-center justify-center"></div>
              {/* Col Headers */}
              {reviewsToCompare.map((r, i) => (
                <div key={i} className="text-[10px] font-bold text-gray-400 font-mono text-center truncate px-1 py-1" title={r}>
                  Ref {String.fromCharCode(65 + i)}
                </div>
              ))}

              {/* Rows */}
              {reviewsToCompare.map((rowRef, rowIndex) => (
                <React.Fragment key={rowIndex}>
                  {/* Row Header */}
                  <div className="text-[10px] font-bold text-gray-400 font-mono flex items-center pr-2 truncate" title={rowRef}>
                    Ref {String.fromCharCode(65 + rowIndex)}
                  </div>
                  {/* Cells */}
                  {reviewsToCompare.map((colRef, colIndex) => {
                    const item = similarityMatrix.find(
                      m => m.x === `Review ${String.fromCharCode(65 + rowIndex)}` && 
                           m.y === `Review ${String.fromCharCode(65 + colIndex)}`
                    ) || { value: 0 };
                    
                    const val = item.value;
                    const colorClass = getHeatmapColor(val);
                    const isSelected = selectedPair.rowIdx === rowIndex && selectedPair.colIdx === colIndex;

                    return (
                      <button
                        key={colIndex}
                        onClick={() => handleCellClick(rowIndex, colIndex, val)}
                        className={`aspect-square rounded-xl flex flex-col items-center justify-center text-[11px] font-bold font-mono transition-all duration-150 cursor-pointer border ${colorClass} ${
                          isSelected ? 'ring-2 ring-accent ring-offset-2 ring-offset-gray-950 scale-105 z-10' : ''
                        }`}
                        title={`Click to compare Ref ${String.fromCharCode(65 + rowIndex)} & Ref ${String.fromCharCode(65 + colIndex)} (${(val * 100).toFixed(0)}%)`}
                      >
                        {val.toFixed(2)}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Similarity Legend */}
          <div className="p-4 bg-gray-950/70 border border-gray-800 rounded-2xl space-y-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Similarity Threshold Legend</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
              <div className="flex items-center gap-2 p-2 bg-gray-900 border border-gray-800 rounded-lg">
                <span className="w-3 h-3 rounded bg-gray-900 border border-gray-700"></span>
                <div>
                  <span className="text-gray-300 font-semibold block">Low</span>
                  <span className="text-[9px] text-gray-500">&lt; 0.40</span>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 bg-warning/10 border border-warning/30 rounded-lg">
                <span className="w-3 h-3 rounded bg-warning"></span>
                <div>
                  <span className="text-warning font-semibold block">Medium</span>
                  <span className="text-[9px] text-warning/70">0.40 - 0.79</span>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 bg-danger/10 border border-danger/30 rounded-lg">
                <span className="w-3 h-3 rounded bg-danger"></span>
                <div>
                  <span className="text-danger font-semibold block">High</span>
                  <span className="text-[9px] text-danger/70">0.80 - 0.94</span>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 bg-primary/10 border border-primary/30 rounded-lg">
                <span className="w-3 h-3 rounded bg-primary"></span>
                <div>
                  <span className="text-primary-light font-semibold block">Very High</span>
                  <span className="text-[9px] text-primary-light/70">≥ 0.95 (Self)</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Interactive Review Comparison & Explainability (5 cols) */}
        <div className="lg:col-span-5 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <Eye size={16} className="text-accent" />
                <h3 className="text-sm font-bold text-white">Review Inspector &amp; Pairwise Alignment</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-accent/15 text-accent border border-accent/30">
                Ref {String.fromCharCode(65 + selectedPair.rowIdx)} vs Ref {String.fromCharCode(65 + selectedPair.colIdx)}
              </span>
            </div>

            {/* Side-by-side text comparison with highlighted matching words */}
            <div className="space-y-3">
              {/* Review A */}
              <div className="p-3.5 bg-gray-950 border border-gray-800 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-accent font-mono uppercase">
                    Ref {String.fromCharCode(65 + selectedPair.rowIdx)} Text
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">Source Review 1</span>
                </div>
                <p className="text-xs leading-relaxed text-gray-300">
                  {renderHighlightedText(selectedPair.rowText, selectedPair.colText)}
                </p>
              </div>

              {/* Review B */}
              <div className="p-3.5 bg-gray-950 border border-gray-800 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-accent font-mono uppercase">
                    Ref {String.fromCharCode(65 + selectedPair.colIdx)} Text
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">Source Review 2</span>
                </div>
                <p className="text-xs leading-relaxed text-gray-300">
                  {renderHighlightedText(selectedPair.colText, selectedPair.rowText)}
                </p>
              </div>
            </div>

            {/* Explainability Panel */}
            <div className="p-4 bg-gray-950 border border-gray-800 rounded-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-gray-800/80 pb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Cpu size={14} className="text-accent" /> Explainability Analysis
                </span>
                <span className={`text-xs font-mono font-black ${
                  selectedPair.val >= 0.8 ? 'text-danger' : selectedPair.val >= 0.4 ? 'text-warning' : 'text-success'
                }`}>
                  {(selectedPair.val * 100).toFixed(0)}% Match
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center text-gray-400">
                  <span>Cosine Similarity:</span>
                  <span className="font-mono font-bold text-white">{selectedPair.val.toFixed(3)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-400">
                  <span>Detection Model:</span>
                  <span className="font-mono text-accent">Sentence-BERT (all-MiniLM-L6-v2)</span>
                </div>
                <div className="flex justify-between items-center text-gray-400">
                  <span>Flag Reason:</span>
                  <span className="font-medium text-gray-200">
                    {selectedPair.val >= 0.8 
                      ? "High template redundancy & lexical overlap" 
                      : selectedPair.val >= 0.4 
                      ? "Moderate semantic similarity" 
                      : "Independent genuine review structure"}
                  </span>
                </div>
              </div>

              {selectedPair.val >= 0.8 && (
                <div className="p-2.5 bg-danger/10 border border-danger/30 rounded-xl flex items-start gap-2 text-[11px] text-danger">
                  <ShieldAlert size={14} className="shrink-0 mt-0.5" />
                  <span>
                    <strong>Coordinated Campaign Warning:</strong> Cosine similarity breaches the critical redundancy threshold (0.80). Recommended for batch removal.
                  </span>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

      {/* 3. Language Distribution & Sentiment Analysis Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Language Distribution Donut Chart */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <div className="flex items-center gap-2">
              <Languages size={16} className="text-accent" />
              <h3 className="text-sm font-bold text-white">Language Distribution Breakdown</h3>
            </div>
            <span className="text-[10px] text-gray-500 font-mono">Multilingual Detection</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={languages}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {languages.map((entry, index) => (
                      <Cell key={`lang-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2">
              {languages.map((l, idx) => (
                <div key={idx} className="p-3 bg-gray-950 border border-gray-800 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: l.color }}></span>
                    <span className="text-xs font-semibold text-white">{l.name}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-gray-300">{l.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sentiment Analysis Bar Chart */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 size={16} className="text-success" />
              <h3 className="text-sm font-bold text-white">Sentiment Polarization Analysis</h3>
            </div>
            <span className="text-[10px] text-success font-mono font-semibold">Avg Polarity: +0.48</span>
          </div>

          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sentimentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151', borderRadius: '12px' }} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {sentimentData.map((entry, index) => (
                    <Cell key={`sent-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono border-t border-gray-800 pt-3">
            <div className="p-2 bg-gray-950 rounded-xl border border-gray-800">
              <span className="text-success font-bold block">Positive</span>
              <span className="text-white text-xs font-semibold mt-0.5 block">64%</span>
            </div>
            <div className="p-2 bg-gray-950 rounded-xl border border-gray-800">
              <span className="text-primary-light font-bold block">Neutral</span>
              <span className="text-white text-xs font-semibold mt-0.5 block">21%</span>
            </div>
            <div className="p-2 bg-gray-950 rounded-xl border border-gray-800">
              <span className="text-danger font-bold block">Negative</span>
              <span className="text-white text-xs font-semibold mt-0.5 block">15%</span>
            </div>
          </div>
        </div>

      </div>

      {/* 4. Top Keywords & Repeated Phrases Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Top Keywords / Tag Cloud Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <div className="flex items-center gap-2">
              <Tag size={16} className="text-accent" />
              <h3 className="text-sm font-bold text-white">Top NLP Extracted Keywords</h3>
            </div>
            {/* Filter buttons */}
            <div className="flex items-center gap-1 bg-gray-950 p-1 rounded-xl border border-gray-800">
              {['all', 'suspicious', 'normal'].map(filter => (
                <button
                  key={filter}
                  onClick={() => setActiveKeywordFilter(filter)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold capitalize transition-all ${
                    activeKeywordFilter === filter
                      ? "bg-accent/20 text-accent border border-accent/30"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-gray-400">
            N-gram keyphrases weighted by TF-IDF &amp; BERT embeddings. Red pills indicate high-risk superlative descriptors common in bot farms.
          </p>

          <div className="flex flex-wrap gap-2.5 p-4 bg-gray-950 border border-gray-800 rounded-2xl min-h-[160px] items-center justify-center">
            {filteredWords.map((item, idx) => (
              <span
                key={idx}
                className={`px-3 py-1.5 rounded-xl font-bold select-none border transition-all hover:scale-105 duration-150 cursor-pointer ${
                  item.isSuspicious 
                    ? "bg-danger/10 text-danger border-danger/30 hover:bg-danger/20" 
                    : "bg-success/10 text-success border-success/30 hover:bg-success/20"
                }`}
                style={{ fontSize: `${Math.min(20, 11 + item.freq / 8)}px` }}
                title={`Frequency: ${item.freq} runs`}
              >
                {item.word} ({item.freq})
              </span>
            ))}
          </div>

          <div className="flex items-center gap-4 text-[10px] text-gray-500 font-mono pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-danger/10 border border-danger/30 rounded inline-block"></span>
              Suspicious Superlative Indicator
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-success/10 border border-success/30 rounded inline-block"></span>
              Verified Natural Descriptor
            </span>
          </div>
        </div>

        {/* Top Repeated Phrases Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <div className="flex items-center gap-2">
              <BrainCircuit size={16} className="text-primary-light" />
              <h3 className="text-sm font-bold text-white">Repeated Template Phrases</h3>
            </div>
            <span className="text-[10px] text-gray-500 font-mono">N-Gram Clustered</span>
          </div>

          <p className="text-xs text-gray-400">
            Identified recurring multi-word sequences across independent user accounts.
          </p>

          <div className="space-y-2.5">
            {repeatedPhrases.map((phrase, idx) => (
              <div key={idx} className="p-3 bg-gray-950 border border-gray-800 rounded-2xl flex items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-white truncate font-mono">
                    "{phrase.phrase}"
                  </p>
                  <span className="text-[10px] text-gray-500 block truncate">
                    {phrase.impact}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono font-bold text-gray-300 bg-gray-900 border border-gray-800 px-2 py-0.5 rounded-lg">
                    {phrase.count}x
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    phrase.risk === 'High Risk'
                      ? 'bg-danger/15 text-danger border-danger/30'
                      : phrase.risk === 'Medium Risk'
                      ? 'bg-warning/15 text-warning border-warning/30'
                      : 'bg-success/15 text-success border-success/30'
                  }`}>
                    {phrase.risk}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 5. Topic Modeling Matrix Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2">
            <Layers size={16} className="text-accent" />
            <h3 className="text-sm font-bold text-white">Topic Modeling Threat Vectors</h3>
          </div>
          <span className="text-[10px] text-gray-500 font-mono">LDA &amp; Sentence Cluster Mapping</span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-gray-800 bg-gray-950/60">
          <table className="w-full text-left text-xs text-gray-400 border-collapse">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-950">
                <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Topic Vector</th>
                <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Review Count</th>
                <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Genuine</th>
                <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Coordinated Fake</th>
                <th className="p-4 font-bold text-white uppercase tracking-wider text-[10px]">Risk Level</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((t, idx) => (
                <tr key={idx} className="border-b border-gray-900 hover:bg-gray-900/40 transition-colors">
                  <td className="p-4 font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-accent"></span>
                    {t.topic}
                  </td>
                  <td className="p-4 font-mono font-semibold text-gray-300">{t.count}</td>
                  <td className="p-4 text-success font-semibold font-mono">{t.genuinePct}%</td>
                  <td className="p-4 text-danger font-semibold font-mono">{t.fakePct}%</td>
                  <td className="p-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      t.fakePct >= 20
                        ? 'bg-danger/15 text-danger border-danger/30'
                        : t.fakePct >= 10
                        ? 'bg-warning/15 text-warning border-warning/30'
                        : 'bg-success/15 text-success border-success/30'
                    }`}>
                      {t.fakePct >= 20 ? 'High Risk' : t.fakePct >= 10 ? 'Medium Risk' : 'Low Risk'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
