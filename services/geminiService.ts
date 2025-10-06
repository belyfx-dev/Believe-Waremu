
import { GoogleGenAI, Type } from '@google/genai';
import type { Trade, WeeklySummary } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const analyzeTrade = async (trade: Trade): Promise<string> => {
    const prompt = `You are a professional forex trading coach. Analyze the following trade and provide constructive feedback.
    
    Trade Details:
    - Pair: ${trade.pair.toUpperCase()}
    - Type: ${trade.tradeType}
    - Result: ${trade.result}
    - Profit/Loss: ${trade.pnl > 0 ? '+' : ''}${trade.pnl} USD
    - Trader's Notes: "${trade.notes}"

    Based on these details, please provide:
    1.  **What Went Right:** A brief analysis of positive aspects.
    2.  **What Could Be Improved:** Identify potential mistakes or areas for improvement in the trade setup or management.
    3.  **Actionable Advice:** Suggest a specific, actionable tip for future trades.

    Keep the feedback concise, professional, and encouraging. Format the output as clean text, not markdown.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error analyzing trade:", error);
        return "An error occurred while analyzing the trade. Please check your API key and try again.";
    }
};

export const generateWeeklySummary = async (trades: Trade[]): Promise<WeeklySummary | string> => {
    if (trades.length === 0) {
        return "No trades to analyze for the week.";
    }

    const tradesForPrompt = trades.map(({ pair, tradeType, result, pnl, notes }) => ({
        pair, tradeType, result, pnl, notes
    }));

    const prompt = `Analyze the following forex trades from the past week and generate a performance summary.
    Trades: ${JSON.stringify(tradesForPrompt)}
    
    Provide a summary based on the provided JSON schema.`;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        overallSummary: {
                            type: Type.STRING,
                            description: "A brief, 2-3 sentence summary of the week's trading performance."
                        },
                        commonMistakes: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "Identify and list 2-3 common mistakes or negative patterns observed from the notes and results."
                        },
                        bestTrades: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    pair: { type: Type.STRING },
                                    result: { type: Type.STRING },
                                    reason: { type: Type.STRING, description: "Briefly explain why this was a good trade based on the notes." }
                                },
                                required: ['pair', 'result', 'reason']
                            },
                            description: "Highlight 1-2 of the best trades of the week."
                        },
                        areasForImprovement: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "Suggest 2-3 actionable areas for improvement for the next week."
                        }
                    },
                    required: ["overallSummary", "commonMistakes", "bestTrades", "areasForImprovement"]
                }
            }
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as WeeklySummary;

    } catch (error) {
        console.error("Error generating weekly summary:", error);
        return "An error occurred while generating the weekly summary. The AI model might be unavailable or the response was not valid JSON.";
    }
};
