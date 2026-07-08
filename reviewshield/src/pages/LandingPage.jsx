import React, { useState } from 'react';
import { 
  ShieldCheck, ArrowRight, Zap, Target, Search, Network, 
  HelpCircle, Check, X, Star, DollarSign, ArrowUpRight
} from 'lucide-react';

export default function LandingPage({ onStartDemo, onStartBusiness }) {
  const [billingPeriod, setBillingPeriod] = useState('monthly'); // 'monthly' | 'yearly'

  const features = [
    { 
      icon: Search, 
      title: "Linguistic Pattern Analysis", 
      desc: "Our NLP model evaluates pronoun density, exclamation frequency, and syntax to flag synthetic reviews." 
    },
    { 
      icon: Network, 
      title: "GNN Coordinated Clusters", 
      desc: "Graph Neural Networks analyze review timing, business targeting, and IP similarity to find botnet campaigns." 
    },
    { 
      icon: Zap, 
      title: "Explainable AI (XAI)", 
      desc: "No black box verdicts. Learn exactly which features contributed to a suspicious or fake rating in real-time." 
    },
    { 
      icon: ShieldCheck, 
      title: "Brand Guard Monitoring", 
      desc: "Continuously scan your product listings on Amazon & Flipkart, receiving immediate alerts for negative spam runs." 
    }
  ];

  const comparisonData = [
    { feature: "Individual Text NLP Analysis", us: true, standard: true, none: false },
    { feature: "Coordinated Campaign Detection (GNN)", us: true, standard: false, none: false },
    { feature: "AI-Generated Text Detection (LLM)", us: true, standard: true, none: false },
    { feature: "Clear Explainable Feature Scores", us: true, standard: false, none: false },
    { feature: "Cross-Platform API & Scraping", us: true, standard: false, none: false },
    { feature: "Real-time Under 200ms Latency", us: true, standard: true, none: false }
  ];

  const plans = [
    {
      name: "Starter",
      desc: "For small merchants and active consumers",
      price: billingPeriod === 'monthly' ? 29 : 24,
      features: [
        "Up to 2,000 scans per month",
        "Single text reviewer tools",
        "Explainable AI indicators",
        "API access (10 req/min)",
        "Standard email support"
      ],
      cta: "Start Free Trial",
      popular: false
    },
    {
      name: "Enterprise",
      desc: "Designed for scaling brands & marketplaces",
      price: billingPeriod === 'monthly' ? 149 : 119,
      features: [
        "Unlimited review scans",
        "GNN Coordination Cluster Map",
        "Automated Amazon & Flipkart scraping",
        "Dedicated API key (200 req/min)",
        "Slack & direct engineer support"
      ],
      cta: "Upgrade to Enterprise",
      popular: true
    }
  ];

  return (
    <div className="bg-gray-950 text-gray-300 min-h-screen font-sans">
      {/* Navbar Overlay (Mock) */}
      <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-gray-900">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white">
            <ShieldCheck size={20} />
          </div>
          <span className="font-extrabold text-white text-lg tracking-tight">ReviewShield</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={onStartDemo}
            className="text-gray-400 hover:text-white text-sm font-semibold transition-colors"
          >
            Sign In
          </button>
          <button 
            onClick={onStartDemo}
            className="px-4 py-2 bg-gray-900 border border-gray-800 text-white rounded-lg hover:bg-gray-800 text-sm font-semibold transition-all shadow-sm"
          >
            Launch Sandbox
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center flex flex-col items-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs font-semibold text-accent mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Revolutionary Fake Review Campaign Mitigation
        </div>

        {/* Heading */}
        <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.1] mb-6 max-w-4xl">
          Detect Fake Reviews Before <br />
          <span className="bg-gradient-to-r from-primary via-purple-500 to-accent bg-clip-text text-transparent">
            They Mislead Your Customers
          </span>
        </h1>

        {/* Subtext */}
        <p className="text-base md:text-lg text-gray-400 max-w-2xl leading-relaxed mb-10">
          ReviewShield leverages Natural Language Processing, Machine Learning, and Graph Neural Networks (GNN) to uncover review syndicates and fake campaigns in real-time.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 mb-16 justify-center">
          <button 
            onClick={onStartDemo}
            className="px-8 py-3.5 bg-gradient-to-r from-primary to-accent hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-primary/20 text-base transition-all flex items-center gap-2"
          >
            <span>Try Consumer Demo</span>
            <ArrowRight size={16} />
          </button>
          <button 
            onClick={onStartBusiness}
            className="px-8 py-3.5 bg-gray-900 hover:bg-gray-800 border border-gray-850 text-white font-bold rounded-xl text-base transition-all flex items-center gap-2 shadow-sm"
          >
            <span>Business Dashboard</span>
            <ArrowUpRight size={16} className="text-accent" />
          </button>
        </div>

        {/* Dashboard Mock Preview — Animated Data Visualization */}
        <div className="w-full max-w-5xl rounded-2xl border border-gray-800 bg-gray-900/60 p-3 shadow-2xl relative overflow-hidden backdrop-blur-3xl">
          {/* Top accent glow line */}
          <div className="absolute top-0 left-1/4 right-1/4 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-70"></div>
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent/20 to-transparent"></div>

          <div className="rounded-xl overflow-hidden bg-gray-950 border border-gray-900 p-6 relative">
            {/* Background dot grid */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:20px_20px]"></div>
            
            {/* Mock Dashboard Content */}
            <div className="relative z-10 space-y-4">
              {/* Mock Topbar */}
              <div className="flex items-center justify-between pb-3 border-b border-gray-900">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center">
                    <ShieldCheck size={14} className="text-white" />
                  </div>
                  <span className="text-xs font-bold text-white">ReviewShield</span>
                  <span className="text-[9px] text-gray-600 font-mono ml-2">/ Review Authenticity Checker</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-gray-900 rounded-full border border-gray-800">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-[9px] font-mono text-gray-400">API: 142ms</span>
                  </div>
                  <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center text-[8px] font-bold text-white">RS</div>
                </div>
              </div>

              {/* Mock KPI Row */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: "SCANS TODAY", val: "1,284", color: "#4F46E5", change: "+8.2%" },
                  { label: "FAKE FLAGGED", val: "184", color: "#EF4444", change: "14.3%" },
                  { label: "SUSPICIOUS", val: "302", color: "#F59E0B", change: "23.5%" },
                  { label: "TRUST AVERAGE", val: "78.4%", color: "#10B981", change: "+2.1%" }
                ].map((stat, idx) => (
                  <div key={idx} className="bg-gray-900 rounded-xl p-3 border border-gray-800" style={{ borderLeft: `2px solid ${stat.color}` }}>
                    <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider block">{stat.label}</span>
                    <div className="flex items-baseline justify-between mt-1">
                      <span className="text-lg font-bold text-white font-mono">{stat.val}</span>
                      <span className="text-[8px] font-bold" style={{ color: stat.color }}>{stat.change}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mock Content Row */}
              <div className="grid grid-cols-3 gap-3">
                {/* Review Input mock */}
                <div className="col-span-2 bg-gray-900 rounded-xl p-4 border border-gray-800 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-white">Single Review Evaluator</span>
                    <span className="text-[8px] font-mono text-gray-500">NLP + GNN Pipeline</span>
                  </div>
                  <div className="bg-gray-950 rounded-lg p-3 border border-gray-800 text-[9px] text-gray-400 font-mono h-16 leading-relaxed">
                    "This product is literally the best smart watch ever!! Changed my life completely, absolute masterpiece..."
                    <span className="animate-pulse text-primary">|</span>
                  </div>
                  {/* Fake score bar result */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[8px] text-gray-500">
                      <span>AI-Generated Probability</span>
                      <span className="text-danger font-bold">89%</span>
                    </div>
                    <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-danger rounded-full" style={{ width: '89%' }}></div>
                    </div>
                    <div className="flex justify-between text-[8px] text-gray-500">
                      <span>Human Text Probability</span>
                      <span className="text-success font-bold">11%</span>
                    </div>
                    <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-success rounded-full" style={{ width: '11%' }}></div>
                    </div>
                  </div>
                </div>

                {/* Trust gauge mock */}
                <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 flex flex-col items-center justify-center gap-3">
                  <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider">Credibility Index</span>
                  {/* SVG Gauge */}
                  <div className="relative w-[90px] h-[90px]">
                    <svg className="w-full h-full -rotate-90">
                      <circle cx="45" cy="45" r="36" fill="transparent" stroke="#1f2937" strokeWidth="8" />
                      <circle cx="45" cy="45" r="36" fill="transparent" stroke="#EF4444" strokeWidth="8"
                        strokeDasharray={`${2 * Math.PI * 36 * 0.12} ${2 * Math.PI * 36 * 0.88}`} strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-lg font-extrabold text-danger font-mono">12%</span>
                      <span className="text-[7px] text-gray-500">Trust Rating</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-danger/10 border border-danger/20 rounded-full text-[8px] font-bold text-danger">FAKE CLUSTER</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-gray-900">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white tracking-tight">Technical Innovation Features</h2>
          <p className="text-sm text-gray-400 mt-2">Ensemble detectors covering multiple threat surfaces</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div key={idx} className="bg-gray-900/60 border border-gray-850 p-6 rounded-2xl flex gap-4 hover:border-gray-800 transition-all">
                <div className="w-10 h-10 shrink-0 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center text-accent">
                  <Icon size={18} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white">{f.title}</h3>
                  <p className="text-xs text-gray-400 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-gray-900/40 border-y border-gray-900 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white tracking-tight">How ReviewShield Works</h2>
            <p className="text-sm text-gray-400 mt-2">Mitigating review fraud in four analytical phases</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { num: "01", title: "Review Aggregation", desc: "Users paste review text or submit Flipkart / Amazon product URLs." },
              { num: "02", title: "NLP Vector Extraction", desc: "Text is cleaned and vectorized using advanced BERT embeddings." },
              { num: "03", title: "GNN Mapping", desc: "Metadata maps relational similarities to check for target coordination." },
              { num: "04", title: "Explainable Output", desc: "Get an interactive score gauge, sentiment metrics, and explainable AI insights." }
            ].map((step, idx) => (
              <div key={idx} className="bg-gray-950 border border-gray-850 p-6 rounded-2xl relative">
                <span className="absolute top-4 right-4 text-3xl font-extrabold font-mono text-gray-800/60">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-white mb-2">{step.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white tracking-tight">Comparison With Competitors</h2>
          <p className="text-sm text-gray-400 mt-2">Why ReviewShield provides comprehensive mitigation</p>
        </div>

        <div className="bg-gray-900 border border-gray-850 rounded-2xl overflow-hidden shadow-2xl">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-950/60">
                <th className="p-4 font-bold text-white">Detection Feature</th>
                <th className="p-4 font-bold text-accent text-glow-accent">ReviewShield</th>
                <th className="p-4 font-bold text-gray-500">Standard NLP</th>
                <th className="p-4 font-bold text-gray-500">None (Manual)</th>
              </tr>
            </thead>
            <tbody>
              {comparisonData.map((row, idx) => (
                <tr key={idx} className="border-b border-gray-850/60 hover:bg-gray-850/20 transition-colors">
                  <td className="p-4 font-medium text-white text-xs">{row.feature}</td>
                  <td className="p-4 text-emerald-500">
                    <Check size={18} />
                  </td>
                  <td className="p-4 text-gray-600">
                    {row.standard ? <Check size={16} className="text-gray-500" /> : <X size={16} />}
                  </td>
                  <td className="p-4 text-gray-600">
                    {row.none ? <Check size={16} /> : <X size={16} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-900/20 border-t border-gray-900 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white tracking-tight">Testimonials</h2>
            <p className="text-sm text-gray-400 mt-2">What digital trust officers say about us</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { 
                text: "ReviewShield changed how we monitor our vendor listings. The GNN mapping let us catch coordinated negative review runs targeting our brand within hours, protecting our search ranking.", 
                author: "Sarah Jenkins", role: "VP of Trust & Safety, Nova Tech" 
              },
              { 
                text: "The explainable AI panel makes all the difference. We don't just get a rating — we see account ages, linguistic markers, and perplexity reports. It's an indispensable validation tool.", 
                author: "Marcus Vance", role: "Quality Assurance Director, ShopSphere" 
              }
            ].map((t, idx) => (
              <div key={idx} className="bg-gray-900 border border-gray-850 p-6 rounded-2xl space-y-4">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className="fill-amber-500 stroke-amber-500" />
                  ))}
                </div>
                <p className="text-sm italic text-gray-300">"{t.text}"</p>
                <div>
                  <h4 className="text-xs font-bold text-white">{t.author}</h4>
                  <span className="text-[10px] text-gray-500 font-mono">{t.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-10 flex flex-col items-center">
          <h2 className="text-3xl font-bold text-white tracking-tight font-sans">Flexible SaaS Pricing Plans</h2>
          <p className="text-sm text-gray-400 mt-2">Unlock comprehensive review campaign mitigation</p>
          
          {/* Toggle */}
          <div className="flex items-center gap-3 mt-6 bg-gray-900 border border-gray-800 p-1.5 rounded-xl">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                billingPeriod === 'monthly' ? "bg-primary text-white" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              Monthly billing
            </button>
            <button
              onClick={() => setBillingPeriod('yearly')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                billingPeriod === 'yearly' ? "bg-primary text-white" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              Yearly (Save 20%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {plans.map((p, idx) => (
            <div 
              key={idx} 
              className={`bg-gray-900 border rounded-3xl p-8 relative flex flex-col justify-between ${
                p.popular ? "border-primary shadow-xl shadow-primary/10" : "border-gray-850"
              }`}
            >
              {p.popular && (
                <span className="absolute -top-3 left-6 px-3 py-0.5 bg-primary text-white text-[10px] font-bold uppercase rounded-full tracking-wide">
                  Most Popular
                </span>
              )}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white">{p.name}</h3>
                  <p className="text-xs text-gray-400 mt-1">{p.desc}</p>
                </div>
                
                <div className="flex items-baseline text-white">
                  <span className="text-lg font-bold font-mono">$</span>
                  <span className="text-5xl font-extrabold font-mono tracking-tight">{p.price}</span>
                  <span className="text-xs text-gray-500 font-mono ml-2">/ month</span>
                </div>

                <ul className="space-y-3.5 text-xs text-gray-300">
                  {p.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Check size={14} className="text-accent shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button 
                onClick={onStartDemo}
                className={`w-full py-3 rounded-xl font-bold text-xs mt-8 transition-all ${
                  p.popular 
                    ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg" 
                    : "bg-gray-950 hover:bg-gray-850 text-white border border-gray-800"
                }`}
              >
                {p.cta}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-900 bg-gray-950 py-12 text-center text-xs text-gray-500">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white">
              <ShieldCheck size={14} />
            </div>
            <span className="font-bold text-white text-sm">ReviewShield</span>
          </div>
          <p>© 2026 ReviewShield Inc. Aligned with UN SDGs 9, 12, and 16. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
