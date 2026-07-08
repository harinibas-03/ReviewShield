import React, { useState } from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { MockDataService } from '../services/MockDataService';
import { Cpu, ShieldAlert, BookOpen, PenTool, CheckCircle, BarChart2 } from 'lucide-react';

export default function AIReviewDetection() {
  const [inputText, setInputText] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleTestText = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setLoading(true);
    setTimeout(() => {
      const result = MockDataService.analyzeSingleReview(inputText);
      
      // Calculate custom synthetic metrics
      const aiScore = result.aiScore;
      const humanScore = 100 - aiScore;
      const perp = result.perplexityScore;
      const burst = result.burstinessScore;

      setStats({
        aiScore,
        humanScore,
        perplexity: perp,
        burstiness: burst,
        verdict: result.verdict,
        radarData: [
          { subject: 'Word Pattern', A: aiScore > 50 ? Math.floor(Math.random() * 20) + 75 : Math.floor(Math.random() * 20) + 15, B: 100 - aiScore },
          { subject: 'Sentence Length', A: aiScore > 50 ? Math.floor(Math.random() * 20) + 80 : Math.floor(Math.random() * 20) + 20, B: 90 - aiScore },
          { subject: 'Punctuation Entropy', A: aiScore > 50 ? Math.floor(Math.random() * 20) + 85 : Math.floor(Math.random() * 20) + 10, B: 95 - aiScore },
          { subject: 'Noun-Pronoun Ratio', A: aiScore > 50 ? Math.floor(Math.random() * 20) + 70 : Math.floor(Math.random() * 20) + 30, B: 85 - aiScore },
          { subject: 'Repetitive Adjectives', A: aiScore > 50 ? Math.floor(Math.random() * 20) + 90 : Math.floor(Math.random() * 20) + 5, B: 99 - aiScore }
        ]
      });
      setLoading(false);
    }, 1200);
  };

  // Preset metric distributions for overall models
  const distributionData = [
    { name: '0%', human: 95, ai: 5 },
    { name: '10%', human: 92, ai: 8 },
    { name: '20%', human: 88, ai: 12 },
    { name: '30%', human: 75, ai: 25 },
    { name: '40%', human: 62, ai: 45 },
    { name: '50%', human: 45, ai: 68 },
    { name: '60%', human: 28, ai: 82 },
    { name: '75%', human: 12, ai: 91 },
    { name: '90%', human: 5, ai: 96 },
    { name: '100%', human: 2, ai: 98 }
  ];

  return (
    <div className="space-y-6">
      {/* Visual Metric Headers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 flex flex-col justify-between min-h-[140px] shadow-md">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">Syntactic Perplexity</span>
            <BookOpen size={16} className="text-accent" />
          </div>
          <div className="mt-3">
            <h4 className="text-3xl font-extrabold text-white font-mono">
              {stats ? stats.perplexity.toFixed(1) : "118.4"}
            </h4>
            <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
              Measures word prediction predictability. Lower scores indicate higher probability of LLM generated text.
            </p>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 flex flex-col justify-between min-h-[140px] shadow-md">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">Syntactic Burstiness</span>
            <PenTool size={16} className="text-primary-light" />
          </div>
          <div className="mt-3">
            <h4 className="text-3xl font-extrabold text-white font-mono">
              {stats ? stats.burstiness.toFixed(1) : "3.2"}
            </h4>
            <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
              Sentence-length variance indicator. Humans write with high variance (high burstiness); AI writes uniformly (low burstiness).
            </p>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 flex flex-col justify-between min-h-[140px] shadow-md">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">Model Verdict Confidence</span>
            <Cpu size={16} className="text-success" />
          </div>
          <div className="mt-3">
            <h4 className={`text-2xl font-extrabold capitalize ${
              stats ? (stats.verdict === 'fake' ? 'text-danger' : stats.verdict === 'suspicious' ? 'text-warning' : 'text-success') : 'text-success'
            }`}>
              {stats ? stats.verdict : "Genuine Pattern"}
            </h4>
            <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
              Ensemble structural evaluation calculating lexical entropy and pronoun indicators.
            </p>
          </div>
        </div>
      </div>

      {/* Main Analyzer Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Testing area */}
        <div className="lg:col-span-3 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-gray-850 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Cpu size={16} className="text-accent text-glow-accent" />
              <span>Lexical Predictability Playground</span>
            </h3>
            <span className="text-[10px] text-gray-500 font-mono">Structure Check</span>
          </div>

          <form onSubmit={handleTestText} className="space-y-4">
            <p className="text-xs text-gray-400">
              Paste a review block below to extract raw perplexity indicators, bursts, and stylistic vectors.
            </p>
            <textarea
              required
              rows={6}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste text (e.g., 'Super fast shipping! Absolutely perfect. Best product ever!')"
              className="w-full bg-gray-950 border border-gray-850 rounded-xl p-4 text-sm text-gray-300 placeholder-gray-650 focus:outline-none focus:border-primary/50 resize-none scrollbar-thin"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="w-full py-2.5 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl text-xs transition-all disabled:opacity-50"
            >
              {loading ? "Calculating perplexity thresholds..." : "Test Lexical Features"}
            </button>
          </form>

          {/* Radar details */}
          {stats && !loading && (
            <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl flex flex-col md:flex-row items-center gap-6 animate-in fade-in duration-200">
              <div className="w-[180px] h-[180px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={stats.radarData}>
                    <PolarGrid stroke="#374151" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 8 }} />
                    <Radar name="AI Prob" dataKey="A" stroke="#EF4444" fill="#EF4444" fillOpacity={0.25} />
                    <Radar name="Human" dataKey="B" stroke="#10B981" fill="#10B981" fillOpacity={0.25} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3 flex-1 text-xs">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block font-mono">Structural Threat Metrics</span>
                <div className="space-y-1 text-gray-400">
                  <div className="flex justify-between border-b border-gray-850 pb-1.5">
                    <span>Syntactic Perplexity Check</span>
                    <span className={`font-bold ${stats.perplexity < 50 ? 'text-danger' : 'text-success'}`}>
                      {stats.perplexity < 50 ? 'Predictable (AI)' : 'Organic (Human)'}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-850 pb-1.5">
                    <span>Sentence Length Burstiness</span>
                    <span className={`font-bold ${stats.burstiness < 4.0 ? 'text-danger' : 'text-success'}`}>
                      {stats.burstiness < 4.0 ? 'Uniform (AI)' : 'Varied (Human)'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Final Generative Verdict</span>
                    <span className="font-bold text-white uppercase">{stats.verdict}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Global comparison charts */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="flex items-center gap-2 border-b border-gray-850 pb-3">
            <Cpu size={16} className="text-primary-light" />
            <h3 className="text-sm font-bold text-white">Probability Distribution (Human vs AI)</h3>
          </div>
          <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
            Illustrating probability density curves of linguistic benchmarks. Synthetic models congregate at low entropy scopes.
          </p>

          <div className="h-[200px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={distributionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" stroke="#6b7280" tickLine={false} />
                <YAxis stroke="#6b7280" tickLine={false} />
                <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151' }} />
                <Legend />
                <Area type="monotone" dataKey="human" name="Human Style Curve" stroke="#10B981" fill="#10B981" fillOpacity={0.12} />
                <Area type="monotone" dataKey="ai" name="AI Style Curve" stroke="#EF4444" fill="#EF4444" fillOpacity={0.12} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
