from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime
from enum import Enum

class FundType(str, Enum):
    GROWTH = "growth"
    VALUE = "value"
    BALANCED = "balanced"
    INCOME = "income"
    TECHNOLOGY = "technology"
    HEALTHCARE = "healthcare"

class Holding(BaseModel):
    ticker: str
    company_name: str
    shares: float
    current_price: float
    market_value: float
    weight: float
    sector: str
    last_updated: datetime

class PerformanceMetric(BaseModel):
    date: str
    value: float
    daily_return: Optional[float] = None
    cumulative_return: Optional[float] = None

class Fund(BaseModel):
    fund_id: str
    name: str
    fund_type: FundType
    description: str
    total_assets: float
    inception_date: datetime
    expense_ratio: float
    manager_name: str
    holdings: List[Holding]
    performance: List[PerformanceMetric]
    benchmark: Optional[str] = "SPY"
    
class FundSummary(BaseModel):
    fund_id: str
    name: str
    fund_type: FundType
    total_assets: float
    current_nav: float
    daily_return: float
    ytd_return: float
    one_year_return: float
    holdings_count: int

class PeerComparison(BaseModel):
    fund_id: str
    fund_name: str
    ytd_return: float
    one_year_return: float
    expense_ratio: float
    total_assets: float
    sharpe_ratio: Optional[float] = None

class DashboardData(BaseModel):
    total_aum: float
    total_funds: int
    best_performer: str
    worst_performer: str
    fund_summaries: List[FundSummary]