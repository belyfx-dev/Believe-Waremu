
import React, { useState, useContext, useMemo } from 'react';
import { TradesContext } from '../../App';
import type { Trade, WeeklySummary } from '../../types';
import { analyzeTrade, generateWeeklySummary } from '../../services/geminiService';
import { Card, CardHeader } from '../ui/Card';
import { Bot, Lightbulb, CheckCircle, XCircle, Trophy, TrendingUp } from 'lucide-react';

const AiAnalysisPage = () => {
    const { trades } = useContext(TradesContext);
    const [selectedTradeId, setSelectedTradeId] = useState<string>('');
    const [analysisResult, setAnalysisResult] = useState<string>('');
    const [summaryResult, setSummaryResult] = useState<WeeklySummary | string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isSummarizing, setIsSummarizing] = useState(false);

    const handleAnalyzeTrade = async () => {
        if (!selectedTradeId) return;
        const tradeToAnalyze = trades.find(t => t.id === selectedTradeId);
        if (tradeToAnalyze) {
            setIsAnalyzing(true);
            setAnalysisResult('');
            try {
                const result = await analyzeTrade(tradeToAnalyze);
                setAnalysisResult(result);
            } catch (error) {
                setAnalysisResult('Failed to get analysis. Please try again.');
            } finally {
                setIsAnalyzing(false);
            }
        }
    };

    const handleGenerateSummary = async () => {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        const recentTrades = trades.filter(t => new Date(t.date) >= oneWeekAgo);

        setIsSummarizing(true);
        setSummaryResult(null);
        try {
            const result = await generateWeeklySummary(recentTrades);
            setSummaryResult(result);
        } catch (error) {
            setSummaryResult('Failed to generate summary. Please try again.');
        } finally {
            setIsSummarizing(false);
        }
    };

    const formattedAnalysis = useMemo(() => {
        return analysisResult.split('\n').map((line, index) => {
            if (line.trim() === '') return <br key={index} />;
            return <p key={index} className="mb-2">{line}</p>;
        });
    }, [analysisResult]);

    const SummaryDisplay = ({ summary }: { summary: WeeklySummary | string | null}) => {
        if (!summary) return null;
        if (typeof summary === 'string') {
            return <p className="text-gray-400">{summary}</p>;
        }
        return (
            <div className="space-y-4 text-gray-300">
                <div>
                    <h3 className="font-bold text-brand-green flex items-center gap-2"><Lightbulb size={18}/> Overall Summary</h3>
                    <p>{summary.overallSummary}</p>
                </div>
                <div>
                    <h3 className="font-bold text-red-400 flex items-center gap-2"><XCircle size={18}/> Common Mistakes</h3>
                    <ul className="list-disc list-inside pl-2">
                        {summary.commonMistakes.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
                 <div>
                    <h3 className="font-bold text-yellow-400 flex items-center gap-2"><Trophy size={18}/> Best Trades</h3>
                    <ul className="list-disc list-inside pl-2">
                        {summary.bestTrades.map((item, i) => <li key={i}><strong>{item.pair}:</strong> {item.reason}</li>)}
                    </ul>
                </div>
                <div>
                    <h3 className="font-bold text-blue-400 flex items-center gap-2"><TrendingUp size={18}/> Areas for Improvement</h3>
                    <ul className="list-disc list-inside pl-2">
                        {summary.areasForImprovement.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-brand-green">AI Analysis</h1>
                <p className="text-gray-400">Get Gemini-powered insights on your trading.</p>
            </header>

            <Card>
                <CardHeader>Trade Analysis Assistant</CardHeader>
                <div className="space-y-4">
                    <select
                        value={selectedTradeId}
                        onChange={(e) => setSelectedTradeId(e.target.value)}
                        className="w-full bg-brand-gray border border-gray-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-green focus:outline-none transition"
                    >
                        <option value="">-- Select a trade to analyze --</option>
                        {trades.map(trade => (
                            <option key={trade.id} value={trade.id}>
                                {trade.pair.toUpperCase()} - {trade.tradeType} - {new Date(trade.date).toLocaleDateString()}
                            </option>
                        ))}
                    </select>
                    <button
                        onClick={handleAnalyzeTrade}
                        disabled={!selectedTradeId || isAnalyzing}
                        className="w-full flex justify-center items-center gap-2 bg-brand-green text-black font-bold py-3 rounded-lg hover:bg-opacity-90 transition-all duration-200 shadow-green-glow-sm hover:shadow-green-glow disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Bot size={20} />
                        {isAnalyzing ? 'Analyzing...' : 'Analyze Trade'}
                    </button>
                    {analysisResult && (
                        <div className="mt-4 p-4 bg-black/30 rounded-lg border border-gray-700">
                            <h3 className="font-bold text-lg text-brand-green mb-2">Analysis Feedback:</h3>
                            <div className="text-gray-300 whitespace-pre-wrap">{formattedAnalysis}</div>
                        </div>
                    )}
                </div>
            </Card>

            <Card>
                <CardHeader>Weekly Summary Generator</CardHeader>
                <div className="space-y-4">
                     <p className="text-sm text-gray-400">Analyzes trades from the last 7 days.</p>
                    <button
                        onClick={handleGenerateSummary}
                        disabled={isSummarizing}
                        className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Bot size={20} />
                        {isSummarizing ? 'Generating...' : 'Generate Weekly Summary'}
                    </button>
                    {isSummarizing && <p className="text-center text-gray-400">AI is thinking... This may take a moment.</p>}
                     {summaryResult && (
                        <div className="mt-4 p-4 bg-black/30 rounded-lg border border-gray-700">
                            <h3 className="font-bold text-lg text-brand-green mb-2">Weekly Performance Summary:</h3>
                            <SummaryDisplay summary={summaryResult} />
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default AiAnalysisPage;
