
export enum TradeType {
  Buy = 'Buy',
  Sell = 'Sell',
}

export enum TradeResult {
  Win = 'Win',
  Loss = 'Loss',
}

export interface Trade {
  id: string;
  pair: string;
  tradeType: TradeType;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  lotSize: number;
  result: TradeResult;
  pnl: number;
  date: string;
  notes: string;
}

export interface WeeklySummary {
    overallSummary: string;
    commonMistakes: string[];
    bestTrades: {
        pair: string;
        result: string;
        reason: string;
    }[];
    areasForImprovement: string[];
}
