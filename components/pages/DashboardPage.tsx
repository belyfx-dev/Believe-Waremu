
import React, { useContext, useMemo, useState } from 'react';
import { TradesContext } from '../../App';
import type { Trade } from '../../types';
import { TradeResult } from '../../types';
import { DollarSign, Percent, BarChart2, BookOpen, Trash2, Filter } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Card, CardHeader } from '../ui/Card';

const StatCard = ({ title, value, icon, colorClass }: { title: string; value: string | number; icon: React.ReactNode; colorClass: string }) => (
  <Card className="flex items-center p-4">
    <div className={`p-3 rounded-full mr-4 ${colorClass}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-400">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </Card>
);

const TradeItem = ({ trade, onDelete }: { trade: Trade; onDelete: (id: string) => void }) => (
    <div className="bg-gray-800/50 p-3 rounded-md mb-2 flex justify-between items-center">
        <div>
            <div className="flex items-center gap-2">
                <span className={`font-bold text-lg ${trade.result === TradeResult.Win ? 'text-green-400' : 'text-red-400'}`}>
                    {trade.pair.toUpperCase()}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${trade.tradeType === 'Buy' ? 'bg-blue-600' : 'bg-purple-600'}`}>
                    {trade.tradeType}
                </span>
            </div>
            <p className="text-sm text-gray-400">{new Date(trade.date).toLocaleDateString()}</p>
        </div>
        <div className="text-right flex items-center gap-4">
             <p className={`font-semibold text-lg ${trade.pnl >= 0 ? 'text-brand-green' : 'text-red-500'}`}>
                {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
            </p>
            <button onClick={() => onDelete(trade.id)} className="text-gray-500 hover:text-red-500 transition-colors">
                <Trash2 size={18} />
            </button>
        </div>
    </div>
);


export const DashboardPage = () => {
    const { trades, deleteTrade } = useContext(TradesContext);
    const [searchTerm, setSearchTerm] = useState('');

    const stats = useMemo(() => {
        const totalTrades = trades.length;
        if (totalTrades === 0) {
            return { totalTrades: 0, winRate: 0, totalPnl: 0, bestPair: 'N/A' };
        }
        const wins = trades.filter(t => t.result === TradeResult.Win).length;
        const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
        const totalPnl = trades.reduce((acc, t) => acc + t.pnl, 0);

        const pairPnl = trades.reduce((acc, trade) => {
            acc[trade.pair] = (acc[trade.pair] || 0) + trade.pnl;
            return acc;
        }, {} as Record<string, number>);

        const bestPair = Object.keys(pairPnl).length > 0
            ? Object.entries(pairPnl).sort((a, b) => b[1] - a[1])[0][0]
            : 'N/A';
            
        return {
            totalTrades,
            winRate: winRate.toFixed(1),
            totalPnl: totalPnl.toFixed(2),
            bestPair: bestPair.toUpperCase(),
        };
    }, [trades]);

    const chartData = useMemo(() => {
        const weeklyPnl: { [week: string]: number } = {};
        [...trades].reverse().forEach(trade => {
            const date = new Date(trade.date);
            const year = date.getFullYear();
            const week = Math.ceil((((date.getTime() - new Date(year, 0, 1).getTime()) / 86400000) + new Date(year, 0, 1).getDay() + 1) / 7);
            const weekKey = `${year}-W${week}`;
            
            weeklyPnl[weekKey] = (weeklyPnl[weekKey] || 0) + trade.pnl;
        });

        return Object.entries(weeklyPnl).map(([name, pnl], index) => ({ name: name.split('-')[1], pnl, cumulativePnl: Object.values(weeklyPnl).slice(0, index + 1).reduce((a, b) => a + b, 0) }));
    }, [trades]);

    const filteredTrades = useMemo(() => {
        return trades.filter(trade => trade.pair.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [trades, searchTerm]);


    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-brand-green">Traders Log</h1>
                <p className="text-gray-400">Your performance at a glance.</p>
            </header>

            <div className="grid grid-cols-2 gap-4">
                <StatCard title="Total Trades" value={stats.totalTrades} icon={<BarChart2 size={24} />} colorClass="bg-blue-500/20 text-blue-400" />
                <StatCard title="Win Rate" value={`${stats.winRate}%`} icon={<Percent size={24} />} colorClass="bg-green-500/20 text-green-400" />
                <StatCard title="Total P/L" value={`$${stats.totalPnl}`} icon={<DollarSign size={24} />} colorClass="bg-yellow-500/20 text-yellow-400" />
                <StatCard title="Best Pair" value={stats.bestPair} icon={<BookOpen size={24} />} colorClass="bg-purple-500/20 text-purple-400" />
            </div>

            <Card>
                <CardHeader>Performance</CardHeader>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                         <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                            <YAxis stroke="#9ca3af" fontSize={12} />
                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                            <Line type="monotone" dataKey="cumulativePnl" name="Cumulative P/L" stroke="#00ff99" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <Card>
                <CardHeader>Trade History</CardHeader>
                 <div className="relative mb-4">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20}/>
                    <input
                        type="text"
                        placeholder="Filter by pair (e.g., EURUSD)"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-gray-800/60 border border-gray-700 rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-brand-green focus:outline-none transition"
                    />
                </div>
                <div className="max-h-96 overflow-y-auto pr-2">
                    {filteredTrades.length > 0 ? (
                        filteredTrades.map(trade => (
                           <TradeItem key={trade.id} trade={trade} onDelete={deleteTrade} />
                        ))
                    ) : (
                        <p className="text-center text-gray-500 py-4">No trades found. Add your first trade!</p>
                    )}
                </div>
            </Card>
        </div>
    );
};
