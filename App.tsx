
import React, { useState, useMemo } from 'react';
import { HashRouter, Routes, Route, Outlet, NavLink, useLocation } from 'react-router-dom';
import { Home, PlusCircle, Bot } from 'lucide-react';
import { DashboardPage } from './components/pages/DashboardPage';
import { TradeEntryPage } from './components/pages/TradeEntryPage';
// FIX: Corrected the import for AiAnalysisPage to be a default import as it is a default export.
import AiAnalysisPage from './components/pages/AiAnalysisPage';
import type { Trade } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';

export const TradesContext = React.createContext<{
  trades: Trade[];
  addTrade: (trade: Omit<Trade, 'id'>) => void;
  deleteTrade: (id: string) => void;
}>({
  trades: [],
  addTrade: () => {},
  deleteTrade: () => {},
});

const BottomNav = () => {
  const location = useLocation();
  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/add', icon: PlusCircle, label: 'Add Trade' },
    { path: '/ai', icon: Bot, label: 'AI Analysis' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-black border-t border-brand-gray/50 h-16 flex justify-around items-center z-50">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center justify-center transition-colors duration-200 ${
              isActive ? 'text-brand-green' : 'text-gray-400 hover:text-white'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-xs mt-1">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

const AppLayout = () => (
  <div className="min-h-screen bg-brand-dark text-white font-sans">
    <main className="pb-20 p-4 max-w-2xl mx-auto">
      <Outlet />
    </main>
    <BottomNav />
  </div>
);

const App = () => {
  const [trades, setTrades] = useLocalStorage<Trade[]>('trades', []);

  const tradesContextValue = useMemo(() => ({
    trades,
    addTrade: (trade: Omit<Trade, 'id'>) => {
      const newTrade: Trade = { ...trade, id: new Date().toISOString() };
      setTrades(prev => [newTrade, ...prev]);
    },
    deleteTrade: (id: string) => {
        setTrades(prev => prev.filter(trade => trade.id !== id));
    }
  }), [trades, setTrades]);
  
  return (
    <TradesContext.Provider value={tradesContextValue}>
      <HashRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="add" element={<TradeEntryPage />} />
            <Route path="ai" element={<AiAnalysisPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </TradesContext.Provider>
  );
};

export default App;