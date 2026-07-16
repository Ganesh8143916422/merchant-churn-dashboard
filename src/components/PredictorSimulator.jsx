import React, { useState } from 'react';
import { Sliders, Sparkles, AlertTriangle, ShieldCheck, RefreshCw, BarChart2 } from 'lucide-react';

const PRESETS = {
  healthy: {
    name: "Perfect Health",
    volumeDrop: 0,
    supportTickets: 0,
    loginFrequency: 24,
    settlementDays: 1,
    apiSuccess: 99.8
  },
  technical: {
    name: "Technical Integration Issues",
    volumeDrop: 15,
    supportTickets: 6,
    loginFrequency: 18,
    settlementDays: 2,
    apiSuccess: 84.5
  },
  poaching: {
    name: "Competitor Poaching Risk",
    volumeDrop: 60,
    supportTickets: 2,
    loginFrequency: 1,
    settlementDays: 4,
    apiSuccess: 98.2
  },
  dormant: {
    name: "Dormancy Alert",
    volumeDrop: 85,
    supportTickets: 0,
    loginFrequency: 0,
    settlementDays: 1,
    apiSuccess: 99.5
  }
};

export default function PredictorSimulator() {
  const [inputs, setInputs] = useState(PRESETS.healthy);

  const handleSliderChange = (key, val) => {
    setInputs(prev => ({
      ...prev,
      [key]: Number(val)
    }));
  };

  const loadPreset = (presetKey) => {
    setInputs(PRESETS[presetKey]);
  };

  // Live Heuristic Churn Prediction Logic
  const calculateRisk = () => {
    const { volumeDrop, supportTickets, loginFrequency, settlementDays, apiSuccess } = inputs;
    
    // 1. Volume Drop contributes up to 35%
    const volScore = volumeDrop * 0.35;
    
    // 2. Support tickets contributes up to 25% (cap tickets at 10 for max effect)
    const ticketScore = Math.min(supportTickets * 2.5, 25);
    
    // 3. Logins frequency (max 30 logins/week). Low frequency contributes up to 20%
    const loginScore = Math.max(0, (20 - loginFrequency) * 1.0);
    
    // 4. Settlement speed (1 to 10 days). Longer duration contributes up to 10%
    const settleScore = Math.min((settlementDays - 1) * 1.5, 10);
    
    // 5. API Success rate (50% to 100%). Low success contributes up to 10%
    const apiScore = Math.min((100 - apiSuccess) * 0.2, 10);

    const rawScore = volScore + ticketScore + loginScore + settleScore + apiScore;
    return Math.min(100, Math.max(2, Math.round(rawScore)));
  };

  const riskScore = calculateRisk();

  const getRiskDetails = (score) => {
    if (score >= 70) return { label: "CRITICAL CHURN RISK", color: "text-red-400 border-red-500/20 bg-red-500/10", glow: "indicator-glow-high" };
    if (score >= 35) return { label: "MODERATE RISK", color: "text-amber-400 border-amber-500/20 bg-amber-500/10", glow: "indicator-glow-medium" };
    return { label: "SAFE / STABLE ACCOUNT", color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10", glow: "indicator-glow-low" };
  };

  const riskDetails = getRiskDetails(riskScore);

  // Generate dynamic insights
  const getInsights = () => {
    const insights = [];
    if (inputs.volumeDrop > 40) {
      insights.push({
        type: 'error',
        text: `Extreme monthly revenue shrinkage (${inputs.volumeDrop}% drop). Indicates merchant has shifted transaction flows elsewhere.`
      });
    }
    if (inputs.supportTickets >= 5) {
      insights.push({
        type: 'warning',
        text: `High support ticket volume (${inputs.supportTickets} open). Frustration spikes are highly correlated with cancellation.`
      });
    }
    if (inputs.loginFrequency < 3) {
      insights.push({
        type: 'warning',
        text: `Dashboard login frequency is critically low (${inputs.loginFrequency} logins/week). Merchant shows platform disengagement.`
      });
    }
    if (inputs.apiSuccess < 90) {
      insights.push({
        type: 'error',
        text: `Severely degraded checkout API Success (${inputs.apiSuccess}%). Technical integration failures are causing payment failures.`
      });
    }
    if (inputs.settlementDays > 5) {
      insights.push({
        type: 'warning',
        text: `Settlement delay stands at ${inputs.settlementDays} days. High probability of friction regarding cashflow liquidity.`
      });
    }

    if (insights.length === 0) {
      insights.push({
        type: 'success',
        text: "Merchant displays healthy metrics. No critical flags triggered."
      });
    }
    return insights;
  };

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Churn Risk Simulator</h2>
          <p className="text-slate-400 text-sm mt-1">Simulate merchant operating metrics to evaluate churn probabilities and run predictive stress-testing.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Preset Switcher & Sliders (8 columns) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Presets */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-850 space-y-3">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Simulator Templates</span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.keys(PRESETS).map((key) => (
                <button
                  key={key}
                  onClick={() => loadPreset(key)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                    inputs.name === PRESETS[key].name
                      ? 'bg-violet-600 border-violet-500 text-white shadow-md'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {PRESETS[key].name}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders Container */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sliders className="w-4 h-4 text-violet-400" />
              <h4 className="text-sm font-bold text-white">Merchant Metric Sliders</h4>
            </div>

            {/* Slider 1: Volume Drop */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Monthly Transaction Volume Drop</span>
                <span className="text-rose-400 font-bold">{inputs.volumeDrop}% drop</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={inputs.volumeDrop}
                onChange={(e) => handleSliderChange('volumeDrop', e.target.value)}
                className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0% (Stable/Growing)</span>
                <span>50% (Halved)</span>
                <span>100% (No Volume)</span>
              </div>
            </div>

            {/* Slider 2: Support Tickets */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Pending Support Tickets (Last 30 days)</span>
                <span className="text-amber-400 font-bold">{inputs.supportTickets} Tickets</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                value={inputs.supportTickets}
                onChange={(e) => handleSliderChange('supportTickets', e.target.value)}
                className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0 (No tickets)</span>
                <span>5 (Standard workload)</span>
                <span>15 (Severe backlog)</span>
              </div>
            </div>

            {/* Slider 3: Login Frequency */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Dashboard Logins (Per Week)</span>
                <span className="text-emerald-400 font-bold">{inputs.loginFrequency} Logins</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                value={inputs.loginFrequency}
                onChange={(e) => handleSliderChange('loginFrequency', e.target.value)}
                className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0 (Inactive)</span>
                <span>15 (Regular check-ins)</span>
                <span>30 (Highly engaged)</span>
              </div>
            </div>

            {/* Slider 4: Settlement Duration */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Average Settlement Time</span>
                <span className="text-indigo-400 font-bold">{inputs.settlementDays} Days</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={inputs.settlementDays}
                onChange={(e) => handleSliderChange('settlementDays', e.target.value)}
                className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>1 Day (Instant payout)</span>
                <span>5 Days (Noticeable lag)</span>
                <span>10 Days (Maximum delay)</span>
              </div>
            </div>

            {/* Slider 5: API Success Rate */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Checkout API Success Rate</span>
                <span className="text-fuchsia-400 font-bold">{inputs.apiSuccess}% Success</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                step="0.5"
                value={inputs.apiSuccess}
                onChange={(e) => handleSliderChange('apiSuccess', e.target.value)}
                className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>50% (Integration failure)</span>
                <span>90% (Sub-optimal errors)</span>
                <span>100% (Seamless integration)</span>
              </div>
            </div>

          </div>

        </div>

        {/* Right Column: Prediction Dial & Warnings (5 columns) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Live Indicator Dial */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-850 flex flex-col items-center text-center justify-center space-y-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Prediction Output</span>
            
            {/* Custom Circular Visual Score Display */}
            <div className="relative w-40 h-40 flex items-center justify-center">
              {/* Outer Glow Ring */}
              <div className={`absolute inset-0 rounded-full border-4 border-slate-800 transition-all ${riskDetails.glow}`} />
              
              {/* Spinning or Static Radial Gradient Background */}
              <div className="absolute inset-2 bg-slate-950 rounded-full border border-slate-850 flex flex-col items-center justify-center shadow-inner">
                <span className="text-5xl font-extrabold text-white tracking-tighter">{riskScore}%</span>
                <span className="text-[9px] text-slate-400 font-bold tracking-widest mt-1 uppercase">Churn Prob</span>
              </div>
            </div>

            {/* Churn Band Status Badging */}
            <div className={`px-4 py-2 border rounded-xl font-bold text-xs tracking-wider ${riskDetails.color}`}>
              {riskDetails.label}
            </div>

            <p className="text-xs text-slate-400 leading-relaxed px-2">
              This prediction is calculated live by assessing transaction volume drops, pending service alerts, and checkout api stability parameters.
            </p>
          </div>

          {/* Automated Insights & Recommendations */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <h4 className="text-sm font-bold text-white">Risk Diagnostics Insights</h4>
            </div>

            <div className="space-y-3">
              {getInsights().map((insight, idx) => {
                const styles = {
                  error: 'bg-red-500/10 border-red-500/20 text-red-300',
                  warning: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
                  success: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                };
                const Icon = insight.type === 'error' ? AlertTriangle : 
                              insight.type === 'success' ? ShieldCheck : AlertTriangle;
                return (
                  <div key={idx} className={`p-3 rounded-xl border flex gap-3 items-start text-xs ${styles[insight.type]}`}>
                    <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="leading-normal">{insight.text}</p>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
