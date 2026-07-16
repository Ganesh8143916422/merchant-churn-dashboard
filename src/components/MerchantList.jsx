import React, { useState, useMemo } from 'react';
import { Search, Filter, ArrowUpDown, ChevronRight, SlidersHorizontal, AlertTriangle, CheckCircle, HelpCircle } from 'lucide-react';

export default function MerchantList({ merchants, onSelectMerchant }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [selectedRisk, setSelectedRisk] = useState('All');
  const [sortField, setSortField] = useState('churnRisk'); // default sort
  const [sortDirection, setSortDirection] = useState('desc'); // default high risk first

  // Unique list of industries for filtering
  const industries = useMemo(() => {
    return ['All', ...new Set(merchants.map(m => m.industry))];
  }, [merchants]);

  // Handle sort request
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc'); // default to descending for numbers
    }
  };

  // Filter and sort the merchants list
  const filteredMerchants = useMemo(() => {
    let result = [...merchants];

    // Search filter
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(m => 
        m.name.toLowerCase().includes(term) ||
        m.owner.toLowerCase().includes(term) ||
        m.email.toLowerCase().includes(term) ||
        m.id.toLowerCase().includes(term)
      );
    }

    // Industry filter
    if (selectedIndustry !== 'All') {
      result = result.filter(m => m.industry === selectedIndustry);
    }

    // Risk Level filter
    if (selectedRisk !== 'All') {
      result = result.filter(m => m.riskStatus === selectedRisk);
    }

    // Sort operations
    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      // Handle strings
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [merchants, searchTerm, selectedIndustry, selectedRisk, sortField, sortDirection]);

  // Utility to format values
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const getRiskBadge = (status) => {
    switch (status) {
      case 'High':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 indicator-glow-high">
            <AlertTriangle className="w-3.5 h-3.5" />
            High Risk
          </span>
        );
      case 'Medium':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 indicator-glow-medium">
            <AlertTriangle className="w-3.5 h-3.5" />
            Medium Risk
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 indicator-glow-low">
            <CheckCircle className="w-3.5 h-3.5" />
            Low Risk
          </span>
        );
    }
  };

  const getRetentionStatusBadge = (status) => {
    const styles = {
      'No Action': 'bg-slate-800/80 text-slate-400 border-slate-700/50',
      'Under Review': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      'Contacted': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      'Offer Accepted': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      'Resolved': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    };
    return (
      <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium border ${styles[status] || styles['No Action']}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6 p-8 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Merchant Directory</h2>
        <p className="text-slate-400 text-sm mt-1">Browse, query, sort, and filter client accounts to locate high churn vulnerabilities.</p>
      </div>

      {/* Control Panel: Filters & Search */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-850 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Search bar */}
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search by Merchant, ID, Owner, or Email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-500 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Risk Filters */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1">
              <span className="text-[11px] font-semibold text-slate-500 px-2 uppercase tracking-wider">Risk:</span>
              {['All', 'High', 'Medium', 'Low'].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setSelectedRisk(lvl)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                    selectedRisk === lvl 
                      ? 'bg-slate-800 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            {/* Industry Dropdown */}
            <div className="relative flex items-center bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-300 focus:outline-none cursor-pointer"
              >
                {industries.map((ind) => (
                  <option key={ind} value={ind} className="bg-slate-900 text-slate-300">
                    {ind === 'All' ? 'All Industries' : ind}
                  </option>
                ))}
              </select>
            </div>
          </div>

        </div>

        {/* Filter Stats Bar */}
        <div className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-800/50 pt-3">
          <div>
            Showing <span className="text-white font-semibold">{filteredMerchants.length}</span> of <span className="text-slate-300">{merchants.length}</span> merchants
          </div>
          {(searchTerm || selectedIndustry !== 'All' || selectedRisk !== 'All') && (
            <button 
              onClick={() => {
                setSearchTerm('');
                setSelectedIndustry('All');
                setSelectedRisk('All');
              }}
              className="text-violet-400 hover:text-violet-300 font-semibold"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Directory Table */}
      <div className="glass-panel rounded-2xl border border-slate-850 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 border-b border-slate-850 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="py-4 px-6">Merchant Details</th>
                <th className="py-4 px-6 cursor-pointer hover:bg-slate-800/20" onClick={() => handleSort('industry')}>
                  <div className="flex items-center gap-1.5">
                    Industry <ArrowUpDown className="w-3.5 h-3.5" />
                  </div>
                </th>
                <th className="py-4 px-6 cursor-pointer hover:bg-slate-800/20" onClick={() => handleSort('monthlyVolume')}>
                  <div className="flex items-center gap-1.5">
                    Monthly Vol <ArrowUpDown className="w-3.5 h-3.5" />
                  </div>
                </th>
                <th className="py-4 px-6 cursor-pointer hover:bg-slate-800/20" onClick={() => handleSort('churnRisk')}>
                  <div className="flex items-center gap-1.5">
                    Risk Score <ArrowUpDown className="w-3.5 h-3.5" />
                  </div>
                </th>
                <th className="py-4 px-6 cursor-pointer hover:bg-slate-800/20" onClick={() => handleSort('lastActive')}>
                  <div className="flex items-center gap-1.5">
                    Last Active <ArrowUpDown className="w-3.5 h-3.5" />
                  </div>
                </th>
                <th className="py-4 px-6">Retention Action</th>
                <th className="py-4 px-6 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850/60 text-sm text-slate-300">
              {filteredMerchants.length > 0 ? (
                filteredMerchants.map((merchant) => (
                  <tr 
                    key={merchant.id}
                    onClick={() => onSelectMerchant(merchant)}
                    className="hover:bg-slate-800/35 cursor-pointer transition-colors duration-150 group"
                  >
                    {/* Merchant / Owner */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-violet-600/10 to-indigo-600/15 border border-indigo-500/20 flex items-center justify-center font-bold text-violet-400 group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:text-white transition-all duration-200">
                          {merchant.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-white group-hover:text-violet-300 transition-colors">{merchant.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-slate-500 font-mono">{merchant.id}</span>
                            <span className="text-slate-600">•</span>
                            <span className="text-xs text-slate-500">{merchant.owner}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    {/* Industry */}
                    <td className="py-4 px-6">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-900 border border-slate-850 text-slate-400">
                        {merchant.industry}
                      </span>
                    </td>
                    
                    {/* Monthly Volume */}
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-semibold text-slate-100">{formatCurrency(merchant.monthlyVolume)}</p>
                        <p className="text-xs text-slate-500">{merchant.transactionCount} transactions</p>
                      </div>
                    </td>
                    
                    {/* Churn Risk */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              merchant.churnRisk >= 70 ? 'bg-red-500' :
                              merchant.churnRisk >= 30 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${merchant.churnRisk}%` }}
                          />
                        </div>
                        <span className="font-semibold w-8 text-right text-slate-200">
                          {merchant.churnRisk}%
                        </span>
                        {getRiskBadge(merchant.riskStatus)}
                      </div>
                    </td>
                    
                    {/* Last Active */}
                    <td className="py-4 px-6 font-medium text-slate-400">
                      {merchant.lastActive}
                    </td>

                    {/* Retention Action Badge */}
                    <td className="py-4 px-6">
                      {getRetentionStatusBadge(merchant.retentionStatus)}
                    </td>
                    
                    {/* Action Arrow */}
                    <td className="py-4 px-6 text-right">
                      <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all" />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500 font-medium">
                    No merchants found matching the filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
