
import React, { useState, useContext } from 'react';
import { TradesContext } from '../../App';
import { TradeResult, TradeType } from '../../types';
import type { Trade } from '../../types';

export const TradeEntryPage = () => {
    const { addTrade } = useContext(TradesContext);
    const [formData, setFormData] = useState<Omit<Trade, 'id'>>({
        pair: '',
        tradeType: TradeType.Buy,
        entryPrice: 0,
        stopLoss: 0,
        takeProfit: 0,
        lotSize: 0.01,
        result: TradeResult.Win,
        pnl: 0,
        date: new Date().toISOString().split('T')[0],
        notes: ''
    });
    const [isSaved, setIsSaved] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name.match(/Price|Loss|Profit|Size|pnl/) ? parseFloat(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addTrade(formData);
        
        // Reset form
        setFormData({
            pair: '',
            tradeType: TradeType.Buy,
            entryPrice: 0,
            stopLoss: 0,
            takeProfit: 0,
            lotSize: 0.01,
            result: TradeResult.Win,
            pnl: 0,
            date: new Date().toISOString().split('T')[0],
            notes: ''
        });

        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };
    
    const InputField = ({ label, name, type = 'text', value, required = true }: { label: string; name: keyof Omit<Trade, 'id'>, type?: string, value: string | number, required?: boolean }) => (
        <div>
            <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
            <input
                type={type}
                id={name}
                name={name}
                value={value}
                onChange={handleChange}
                required={required}
                step={type === 'number' ? 'any' : undefined}
                className="w-full bg-brand-gray border border-gray-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-green focus:outline-none transition"
            />
        </div>
    );

    const SelectField = ({ label, name, value, options }: { label: string; name: keyof Omit<Trade, 'id'>, value: string, options: string[] }) => (
        <div>
            <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
            <select
                id={name}
                name={name}
                value={value}
                onChange={handleChange}
                className="w-full bg-brand-gray border border-gray-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-green focus:outline-none transition"
            >
                {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
        </div>
    );

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-brand-green">Log a New Trade</h1>
                <p className="text-gray-400">Record the details of your latest position.</p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-4">
                <InputField label="Pair (e.g., EURUSD)" name="pair" value={formData.pair} />
                <div className="grid grid-cols-2 gap-4">
                    <SelectField label="Trade Type" name="tradeType" value={formData.tradeType} options={Object.values(TradeType)} />
                    <SelectField label="Result" name="result" value={formData.result} options={Object.values(TradeResult)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <InputField label="Entry Price" name="entryPrice" type="number" value={formData.entryPrice} />
                    <InputField label="Stop Loss" name="stopLoss" type="number" value={formData.stopLoss} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <InputField label="Take Profit" name="takeProfit" type="number" value={formData.takeProfit} />
                    <InputField label="Lot Size" name="lotSize" type="number" value={formData.lotSize} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <InputField label="Profit / Loss (USD)" name="pnl" type="number" value={formData.pnl} />
                    <InputField label="Date" name="date" type="date" value={formData.date} />
                </div>
                <div>
                    <label htmlFor="notes" className="block text-sm font-medium text-gray-300 mb-1">Notes / Reason for trade</label>
                    <textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows={4}
                        className="w-full bg-brand-gray border border-gray-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-green focus:outline-none transition"
                        placeholder="Why did you take this trade? What was your strategy?"
                    />
                </div>
                <button
                    type="submit"
                    className="w-full bg-brand-green text-black font-bold py-3 rounded-lg hover:bg-opacity-90 transition-all duration-200 shadow-green-glow-sm hover:shadow-green-glow disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Save Trade
                </button>
            </form>
             {isSaved && (
                <div className="text-center py-2 px-4 bg-green-500/20 text-brand-green rounded-lg">
                    Trade saved successfully!
                </div>
            )}
        </div>
    );
};
