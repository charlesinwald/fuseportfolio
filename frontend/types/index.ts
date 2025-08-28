export interface Holding {
  ticker: string;
  company_name: string;
  shares: number;
  current_price: number;
  market_value: number;
  weight: number;
  sector: string;
  last_updated: string;
}

export interface PerformanceMetric {
  date: string;
  value: number;
  daily_return?: number;
  cumulative_return?: number;
}

export interface Fund {
  fund_id: string;
  name: string;
  fund_type: string;
  description: string;
  total_assets: number;
  inception_date: string;
  expense_ratio: number;
  manager_name: string;
  holdings: Holding[];
  performance: PerformanceMetric[];
  benchmark?: string;
}

export interface FundSummary {
  fund_id: string;
  name: string;
  fund_type: string;
  total_assets: number;
  current_nav: number;
  daily_return: number;
  ytd_return: number;
  one_year_return: number;
  holdings_count: number;
}

export interface PeerComparison {
  fund_id: string;
  fund_name: string;
  ytd_return: number;
  one_year_return: number;
  expense_ratio: number;
  total_assets: number;
  sharpe_ratio?: number;
}

export interface DashboardData {
  total_aum: number;
  total_funds: number;
  best_performer: string;
  worst_performer: string;
  fund_summaries: FundSummary[];
}

export interface ChartTooltipContext {
  dataset: {
    label?: string;
  };
  parsed: {
    y: number;
  } | number;
  label?: string;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}