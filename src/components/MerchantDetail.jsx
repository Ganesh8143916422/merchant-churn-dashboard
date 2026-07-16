import React, { useState, useEffect } from 'react';
import { X, Calendar, Mail, User, Info, DollarSign, Activity, AlertTriangle, ShieldCheck, CheckCircle } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function MerchantDetail({ merchant, onClose, onUpdateMerchant }) {
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('No Action');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (merchant) {
      setNotes(merchant.retentionNotes || '');
      setStatus(merchant.retentionStatus || 'No Action');
      setIsSaved(false);
    }
  }, [merchant]);

  if (!merchant) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateMerchant(merchant.id, {
      retentionNotes: notes,
      retentionStatus: status
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500); // Reset save notification
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const getRiskStatusColor = (lvl) => {
    if (lvl === 'High') return 'from-red-500/10 to-red-600/5 text-red-400 border-red-500/30';
    if (lvl === 'Medium') return 'from-amber-500/10 to-amber-600/5 text-amber-400 border-amber-500/30';
    return 'from-emerald-500/10 to-emerald-600/5 text-emerald-400 border-emerald-500/30';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl bg-slate-900 border-l border-slate-800 h-full flex flex-col justify-between shadow-2xl relative">
        
        {/* Header Drawer */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-start bg-slate-950/30">
          <div>
            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getRiskStatusColor(merchant.riskStatus)}`}>
                {merchant.riskStatus} Risk
              </span>
              <span className="text-[10px] text-slate-500 font-mono">ID: {merchant.id}</span>
            </div>
            <h3 className="text-2xl font-bold text-white mt-1.5">{merchant.name}</h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
              <User className="w-3.5 h-3.5 text-slate-500" />
              Owner: {merchant.owner}
            </p>
          </div>
          
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Monthly Volume</span>
              <p className="text-lg font-bold text-white">{formatCurrency(merchant.monthlyVolume)}</p>
              <span className="text-[10px] text-slate-400 block">{merchant.transactionCount} transactions</span>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Churn Risk Score</span>
              <p className="text-lg font-bold text-violet-400">{merchant.churnRisk}%</p>
              <span className="text-[10px] text-slate-400 block">Weekly logins: {merchant.loginFrequency}</span>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Contact Email</span>
              <p className="text-xs font-semibold text-slate-300 truncate">{merchant.email}</p>
              <span className="text-[10px] text-slate-500 flex items-center gap-1">
                <Mail className="w-3 h-3" />
                Active communication
              </span>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Key Details</span>
              <p className="text-xs font-semibold text-slate-300">Active: {merchant.lastActive}</p>
              <span className="text-[10px] text-slate-500 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Joined: {merchant.signupDate}
              </span>
            </div>
          </div>

          {/* Risk Factors Breakdown */}
          <div className="bg-slate-950/30 border border-slate-850 p-4 rounded-xl space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Risk Triggers & Factors
            </h4>
            <div className="flex flex-wrap gap-2 pt-1">
              {merchant.factors.map((factor, i) => (
                <span 
                  key={i} 
                  className={`text-xs px-2.5 py-1 rounded-md font-medium border ${
                    merchant.churnRisk >= 50
                      ? 'bg-red-500/10 text-red-400 border-red-500/20'
                      : 'bg-slate-800 text-slate-400 border-slate-700/50'
                  }`}
                >
                  {factor}
                </span>
              ))}
            </div>
          </div>

          {/* Metrics Area Chart */}
          <div className="bg-slate-950/40 border border-slate-850 p-5 rounded-xl">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">6-Month Volume Trend</h4>
              <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-400/10 px-2 py-0.5 rounded">Processed Volume USD</span>
            </div>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={merchant.metricsHistory}>
                  <defs>
                    <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    tickLine={false} 
                    tickFormatter={(v) => `$${v/1000}k`}
                    width={40}
                  />
                  <Tooltip 
                    formatter={(v) => formatCurrency(v)}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="volume" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorVol)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Retention Action Center */}
          <form onSubmit={handleSave} className="bg-slate-950/30 border border-slate-850 p-5 rounded-xl space-y-4">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <ShieldCheck className="w-4 h-4 text-violet-400" />
              Retention Action Center
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Pipeline Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-sm rounded-lg p-2 focus:outline-none focus:border-violet-500 cursor-pointer font-medium"
                >
                  <option value="No Action">No Action Plan</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Contacted">Merchant Contacted</option>
                  <option value="Offer Accepted">Retention Offer Accepted</option>
                  <option value="Resolved">Issue Resolved</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Open Tickets</label>
                <div className="bg-slate-900 border border-slate-800 text-slate-300 text-sm rounded-lg p-2 font-medium flex justify-between items-center">
                  <span>{merchant.supportTickets} Pending Tickets</span>
                  {merchant.supportTickets > 0 && (
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Retention Notes & Action Items</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Type CRM updates, competitor concerns, discount packages or calls logged..."
                rows="3"
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg p-2.5 focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              {isSaved ? (
                <span className="text-xs font-medium text-emerald-400 flex items-center gap-1 animate-bounce">
                  <CheckCircle className="w-4 h-4" />
                  Action Plan Saved!
                </span>
              ) : (
                <span className="text-xs text-slate-500">Updates sync with local storage.</span>
              )}
              
              <button
                type="submit"
                className="bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-md transition-colors"
              >
                Save Action Plan
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
