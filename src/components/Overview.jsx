import React from 'react';
import { 
  Users, 
  TrendingDown, 
  AlertTriangle, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight,
  ShieldCheck
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line,
  CartesianGrid
} from 'recharts';

export default function Overview({ merchants, onViewList }) {
  // Aggregate Calculations
  const totalCount = merchants.length;
  const highRiskCount = merchants.filter(m => m.churnRisk >= 70).length;
  const mediumRiskCount = merchants.filter(m => m.churnRisk >= 30 && m.churnRisk < 70).length;
  const lowRiskCount = merchants.filter(m => m.churnRisk < 30).length;
  
  const avgRisk = totalCount > 0 
    ? Math.round(merchants.reduce((sum, m) => sum + m.churnRisk, 0) / totalCount) 
    : 0;

  const totalVolume = merchants.reduce((sum, m) => sum + m.monthlyVolume, 0);

  // Revenue At Risk: monthlyVolume * (churnRisk/100) summed up
  const revenueAtRisk = Math.round(
    merchants.reduce((sum, m) => sum + (m.monthlyVolume * (m.churnRisk / 100)), 0)
  );

  // Chart 1: Churn Risk Category Distribution
  const riskDistributionData = [
    { name: 'High Risk (≥70%)', value: highRiskCount, color: '#ef4444' },
    { name: 'Medium Risk (30-69%)', value: mediumRiskCount, color: '#f59e0b' },
    { name: 'Low Risk (<30%)', value: lowRiskCount, color: '#10b981' }
  ];

  // Chart 2: Average Risk & Count by Industry
  const industries = [...new Set(merchants.map(m => m.industry))];
  const industryData = industries.map(ind => {
    const indMerchants = merchants.filter(m => m.industry === ind);
    const avgIndRisk = Math.round(
      indMerchants.reduce((sum, m) => sum + m.churnRisk, 0) / indMerchants.length
    );
    const indHighRisk = indMerchants.filter(m => m.churnRisk >= 70).length;
    return {
      name: ind,
      'Avg Risk %': avgIndRisk,
      'High Risk Count': indHighRisk,
      totalVol: indMerchants.reduce((sum, m) => sum + m.monthlyVolume, 0)
    };
  });

  // Chart 3: Main Churn Risk Factors Breakdown (Count frequency)
  const factorCounts = {};
  merchants.forEach(m => {
    if (m.churnRisk >= 30) {
      m.factors.forEach(f => {
        if (f !== "None - Stable performance") {
          factorCounts[f] = (factorCounts[f] || 0) + 1;
        }
      });
    }
  });
  const factorData = Object.keys(factorCounts).map(key => ({
    factor: key,
    count: factorCounts[key]
  })).sort((a, b) => b.count - a.count);

  // Chart 4: Historical Revenue Trend Comparison (aggregated last 6 months for High Risk vs Stable Risk)
  const months = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  const trendData = months.map(mName => {
    let highRiskVol = 0;
    let stableVol = 0;

    merchants.forEach(m => {
      const hist = m.metricsHistory.find(h => h.month === mName);
      const vol = hist ? hist.volume : m.monthlyVolume;
      if (m.churnRisk >= 50) {
        highRiskVol += vol;
      } else {
        stableVol += vol;
      }
    });

    return {
      month: mName,
      'At-Risk Volume': Math.round(highRiskVol),
      'Stable Volume': Math.round(stableVol)
    };
  });

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const statCards = [
    {
      title: 'Total Merchants',
      value: totalCount,
      change: 'Active users',
      changeType: 'neutral',
      icon: Users,
      color: 'from-blue-500/10 to-indigo-500/5 text-blue-400 border-blue-500/20'
    },
    {
      title: 'Avg Churn Risk Score',
      value: `${avgRisk}%`,
      change: avgRisk > 40 ? 'High average threat' : 'Safe range threshold',
      changeType: avgRisk > 40 ? 'negative' : 'positive',
      icon: AlertTriangle,
      color: avgRisk > 40 
        ? 'from-red-500/10 to-orange-500/5 text-red-400 border-red-500/20' 
        : 'from-amber-500/10 to-yellow-500/5 text-amber-400 border-amber-500/20'
    },
    {
      title: 'High Risk Merchants',
      value: highRiskCount,
      change: `${Math.round((highRiskCount / totalCount) * 100)}% of total list`,
      changeType: 'negative',
      icon: TrendingDown,
      color: 'from-rose-500/10 to-red-500/5 text-rose-400 border-rose-500/20'
    },
    {
      title: 'Revenue At Risk',
      value: formatCurrency(revenueAtRisk),
      change: `${Math.round((revenueAtRisk / totalVolume) * 100)}% of total portfolio`,
      changeType: 'negative',
      icon: DollarSign,
      color: 'from-fuchsia-500/10 to-violet-500/5 text-fuchsia-400 border-fuchsia-500/20'
    }
  ];

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Portfolio Health</h2>
          <p className="text-slate-400 text-sm mt-1">Real-time churn diagnostics, financial exposures, and risk distribution analysis.</p>
        </div>
        <button 
          onClick={onViewList}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all duration-200"
        >
          View Merchant Directory
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div 
              key={i} 
              className={`glass-panel border p-6 rounded-2xl flex justify-between items-start bg-gradient-to-br ${card.color} shadow-sm transition-transform duration-300 hover:scale-[1.01]`}
            >
              <div className="space-y-3">
                <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{card.title}</span>
                <h3 className="text-2xl font-bold text-white tracking-tight">{card.value}</h3>
                <div className="flex items-center gap-1.5">
                  {card.changeType === 'positive' && <ArrowDownRight className="w-3.5 h-3.5 text-emerald-400" />}
                  {card.changeType === 'negative' && <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />}
                  <span className={`text-xs font-medium ${
                    card.changeType === 'positive' ? 'text-emerald-400' :
                    card.changeType === 'negative' ? 'text-rose-400' : 'text-slate-400'
                  }`}>{card.change}</span>
                </div>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/60">
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Risk Distribution (Pie Chart) */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div className="mb-4">
            <h4 className="text-base font-bold text-white">Merchant Risk Breakdown</h4>
            <p className="text-xs text-slate-400">Proportion of merchants categorized by risk levels.</p>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {riskDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} 
                  itemStyle={{ color: '#fff' }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  formatter={(value, entry) => <span className="text-xs text-slate-300 font-medium">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Revenue Trend comparison over time (Line Chart) */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div className="mb-4">
            <h4 className="text-base font-bold text-white">Monthly Volume Exposure Trend</h4>
            <p className="text-xs text-slate-400">Total processed volume trend compared across Risk profiles.</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false}
                  tickFormatter={(v) => `$${v/1000}k`} 
                />
                <Tooltip 
                  formatter={(v) => formatCurrency(v)}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                />
                <Legend 
                  iconType="rect"
                  formatter={(value) => <span className="text-xs text-slate-300 font-medium">{value}</span>}
                />
                <Line type="monotone" dataKey="Stable Volume" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="At-Risk Volume" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Risk Level by Industry (Bar Chart) */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div className="mb-4">
            <h4 className="text-base font-bold text-white">Risk Exposure by Industry</h4>
            <p className="text-xs text-slate-400">Comparing average risk scores and high-risk merchant counts by sector.</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={industryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis yAxisId="left" stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                />
                <Legend 
                  formatter={(value) => <span className="text-xs text-slate-300 font-medium">{value}</span>}
                />
                <Bar yAxisId="left" dataKey="Avg Risk %" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="High Risk Count" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Churn Factors Frequency (Horizontal Bar Chart) */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div className="mb-4">
            <h4 className="text-base font-bold text-white">Key Drivers of Churn Risk</h4>
            <p className="text-xs text-slate-400">Frequency of triggers flagged across at-risk merchants.</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={factorData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                <YAxis dataKey="factor" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} width={120} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                />
                <Bar dataKey="count" fill="#fb923c" radius={[0, 4, 4, 0]} name="Trigger Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
