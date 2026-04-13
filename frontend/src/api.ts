import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export interface Metrics {
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  breakeven_trades: number;
  win_rate: number;
  total_pnl: number;
  gross_profit: number;
  gross_loss: number;
  avg_win: number;
  avg_loss: number;
  profit_factor: number;
  expectancy: number;
  avg_return_pct: number;
  std_return_pct: number;
  best_trade_pct: number;
  worst_trade_pct: number;
  cumulative_return_pct: number;
  sharpe_ratio: number;
  max_drawdown_pct: number;
  var_95: number;
  conditional_var_95: number;
  kelly_fraction: number;
  avg_trade_value_idr: number;
  total_volume_idr: number;
}

export interface Trade {
  trade_date: string;
  ticker: string;
  company_name: string;
  quantity: number;
  buy_price: number;
  sell_price: number;
  pnl_gross: number;
  return_pct: number;
  trade_value_idr: number;
  cumulative_return_pct: number;
  outcome: string;
}

export interface StockAnalysis {
  ticker: string;
  company_name: string;
  total_trades: number;
  winning_trades: number;
  win_rate: number;
  total_pnl: number;
  avg_return_pct: number;
  best_trade_pct: number;
  worst_trade_pct: number;
  profit_factor: number;
  avg_trade_value_idr: number;
}

export interface TimePeriod {
  period: string;
  total_trades: number;
  winning_trades: number;
  win_rate: number;
  total_pnl: number;
  avg_return_pct: number;
  cumulative_return_pct: number;
}

export interface EquityPoint {
  trade_date: string;
  ticker: string;
  return_pct: number;
  cumulative_return_pct: number;
  pnl_gross: number;
}

export interface DrawdownPoint {
  trade_date: string;
  drawdown_pct: number;
}

export interface ReturnDistribution {
  counts: number[];
  bin_edges: number[];
}

export const getMetrics = async (): Promise<Metrics> => {
  const response = await api.get('/api/metrics');
  return response.data;
};

export const getTrades = async (
  params: {
    ticker?: string;
    outcome?: string;
    start_date?: string;
    end_date?: string;
    limit?: number;
    offset?: number;
  } = {}
): Promise<{ total: number; limit: number; offset: number; trades: Trade[] }> => {
  const response = await api.get('/api/trades', { params });
  return response.data;
};

export const getStocks = async (): Promise<{ stocks: StockAnalysis[] }> => {
  const response = await api.get('/api/stocks');
  return response.data;
};

export const getTimeAnalysis = async (
  freq: string = 'M'
): Promise<{ frequency: string; periods: TimePeriod[] }> => {
  const response = await api.get('/api/time-analysis', { params: { freq } });
  return response.data;
};

export const getEquityCurve = async (): Promise<{ equity_curve: EquityPoint[] }> => {
  const response = await api.get('/api/equity-curve');
  return response.data;
};

export const getDrawdown = async (): Promise<{ drawdown: DrawdownPoint[] }> => {
  const response = await api.get('/api/drawdown');
  return response.data;
};

export const getReturnDistribution = async (
  bins: number = 20
): Promise<ReturnDistribution> => {
  const response = await api.get('/api/return-distribution', { params: { bins } });
  return response.data;
};

export const getTickers = async (): Promise<{ tickers: string[] }> => {
  const response = await api.get('/api/available-tickers');
  return response.data;
};

export default api;
