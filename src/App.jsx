import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Overview from './components/Overview';
import MerchantList from './components/MerchantList';
import MerchantDetail from './components/MerchantDetail';
import PredictorSimulator from './components/PredictorSimulator';
import Login from './components/Login';
import { mockMerchants } from './data/mockMerchants';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [merchants, setMerchants] = useState([]);
  const [selectedMerchant, setSelectedMerchant] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize and Sync State from Local Storage
  useEffect(() => {
    // 1. Check Auth Session
    const storedUser = localStorage.getItem('churnguard_session');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // 2. Check Merchants Data
    const storedMerchants = localStorage.getItem('churnguard_merchants');
    if (storedMerchants) {
      setMerchants(JSON.parse(storedMerchants));
    } else {
      // Seed data if first load
      localStorage.setItem('churnguard_merchants', JSON.stringify(mockMerchants));
      setMerchants(mockMerchants);
    }
    setLoading(false);
  }, []);

  const handleLogin = (sessionData) => {
    localStorage.setItem('churnguard_session', JSON.stringify(sessionData));
    setUser(sessionData);
  };

  const handleLogout = () => {
    localStorage.removeItem('churnguard_session');
    setUser(null);
    setActiveTab('overview');
  };

  const handleUpdateMerchant = (id, updatedFields) => {
    const updatedMerchants = merchants.map(m => {
      if (m.id === id) {
        const merged = { ...m, ...updatedFields };
        // Sync the current open detail drawer view as well
        if (selectedMerchant && selectedMerchant.id === id) {
          setSelectedMerchant(merged);
        }
        return merged;
      }
      return m;
    });
    
    setMerchants(updatedMerchants);
    localStorage.setItem('churnguard_merchants', JSON.stringify(updatedMerchants));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Redirect to Login if not authenticated
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex bg-[#0b0f19] min-h-screen">
      {/* Navigation Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout} 
      />

      {/* Main Content Pane */}
      <main className="flex-1 overflow-y-auto h-screen">
        {activeTab === 'overview' && (
          <Overview 
            merchants={merchants} 
            onViewList={() => setActiveTab('merchants')} 
          />
        )}
        {activeTab === 'merchants' && (
          <MerchantList 
            merchants={merchants} 
            onSelectMerchant={(m) => setSelectedMerchant(m)} 
          />
        )}
        {activeTab === 'predictor' && (
          <PredictorSimulator />
        )}
      </main>

      {/* Detail Drawer overlay */}
      {selectedMerchant && (
        <MerchantDetail 
          merchant={selectedMerchant} 
          onClose={() => setSelectedMerchant(null)} 
          onUpdateMerchant={handleUpdateMerchant} 
        />
      )}
    </div>
  );
}
