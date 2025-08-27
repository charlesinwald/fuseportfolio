import random
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import List, Dict, Optional
from app.models import Fund, Holding, PerformanceMetric, FundType, FundSummary, PeerComparison, DashboardData

class MockDataService:
    def __init__(self):
        self.nyse_stocks = [
            {"ticker": "AAPL", "name": "Apple Inc.", "sector": "Technology", "price": 175.43},
            {"ticker": "MSFT", "name": "Microsoft Corporation", "sector": "Technology", "price": 348.10},
            {"ticker": "GOOGL", "name": "Alphabet Inc.", "sector": "Technology", "price": 125.37},
            {"ticker": "AMZN", "name": "Amazon.com Inc.", "sector": "Consumer Discretionary", "price": 127.74},
            {"ticker": "TSLA", "name": "Tesla Inc.", "sector": "Automotive", "price": 248.50},
            {"ticker": "JPM", "name": "JPMorgan Chase & Co.", "sector": "Financials", "price": 147.50},
            {"ticker": "JNJ", "name": "Johnson & Johnson", "sector": "Healthcare", "price": 156.30},
            {"ticker": "V", "name": "Visa Inc.", "sector": "Financials", "price": 234.56},
            {"ticker": "PG", "name": "Procter & Gamble Co.", "sector": "Consumer Staples", "price": 147.22},
            {"ticker": "UNH", "name": "UnitedHealth Group Inc.", "sector": "Healthcare", "price": 493.67},
            {"ticker": "HD", "name": "The Home Depot Inc.", "sector": "Consumer Discretionary", "price": 315.44},
            {"ticker": "MA", "name": "Mastercard Inc.", "sector": "Financials", "price": 378.90},
            {"ticker": "DIS", "name": "The Walt Disney Company", "sector": "Communication Services", "price": 91.27},
            {"ticker": "NVDA", "name": "NVIDIA Corporation", "sector": "Technology", "price": 875.30},
            {"ticker": "NFLX", "name": "Netflix Inc.", "sector": "Communication Services", "price": 445.73},
            {"ticker": "KO", "name": "The Coca-Cola Company", "sector": "Consumer Staples", "price": 58.95},
            {"ticker": "PFE", "name": "Pfizer Inc.", "sector": "Healthcare", "price": 28.45},
            {"ticker": "XOM", "name": "Exxon Mobil Corporation", "sector": "Energy", "price": 104.66},
            {"ticker": "BAC", "name": "Bank of America Corp.", "sector": "Financials", "price": 34.12},
            {"ticker": "WMT", "name": "Walmart Inc.", "sector": "Consumer Staples", "price": 159.43}
        ]
        
        self.fund_templates = [
            {"name": "TechGrowth Alpha Fund", "type": FundType.TECHNOLOGY, "manager": "Sarah Chen"},
            {"name": "Value Discovery Fund", "type": FundType.VALUE, "manager": "Robert Johnson"},
            {"name": "Balanced Opportunity Fund", "type": FundType.BALANCED, "manager": "Maria Rodriguez"},
            {"name": "Healthcare Innovation Fund", "type": FundType.HEALTHCARE, "manager": "Dr. Michael Kim"},
            {"name": "Growth Momentum Fund", "type": FundType.GROWTH, "manager": "Jennifer Park"},
            {"name": "Income Plus Fund", "type": FundType.INCOME, "manager": "David Thompson"}
        ]

    def generate_performance_history(self, days: int = 365, initial_nav: float = 100.0) -> List[PerformanceMetric]:
        """Generate realistic performance history with some volatility"""
        performance = []
        current_nav = initial_nav
        start_date = datetime.now() - timedelta(days=days)
        
        for i in range(days):
            date = start_date + timedelta(days=i)
            daily_return = random.gauss(0.0008, 0.015)  # ~8% annual return with 15% volatility
            current_nav *= (1 + daily_return)
            
            cumulative_return = (current_nav - initial_nav) / initial_nav
            
            performance.append(PerformanceMetric(
                date=date.strftime("%Y-%m-%d"),
                value=round(current_nav, 2),
                daily_return=round(daily_return * 100, 4),
                cumulative_return=round(cumulative_return * 100, 2)
            ))
        
        return performance

    def generate_holdings(self, fund_type: FundType, total_assets: float) -> List[Holding]:
        """Generate realistic holdings based on fund type"""
        holdings = []
        
        # Filter stocks based on fund type
        if fund_type == FundType.TECHNOLOGY:
            available_stocks = [s for s in self.nyse_stocks if s["sector"] == "Technology"]
        elif fund_type == FundType.HEALTHCARE:
            available_stocks = [s for s in self.nyse_stocks if s["sector"] == "Healthcare"]
        else:
            available_stocks = self.nyse_stocks
        
        # Select random stocks (ensure we don't try to select more than available)
        max_holdings = min(15, len(available_stocks))
        min_holdings = min(8, len(available_stocks))
        num_holdings = random.randint(min_holdings, max_holdings)
        selected_stocks = random.sample(available_stocks, num_holdings)
        
        # Generate weights (they should sum to ~100%)
        weights = np.random.dirichlet(np.ones(num_holdings) * 2)  # Dirichlet distribution for weights
        
        for i, stock in enumerate(selected_stocks):
            weight = weights[i]
            market_value = total_assets * weight
            # Add some price variation
            current_price = stock["price"] * random.uniform(0.95, 1.05)
            shares = market_value / current_price
            
            holdings.append(Holding(
                ticker=stock["ticker"],
                company_name=stock["name"],
                shares=round(shares, 2),
                current_price=round(current_price, 2),
                market_value=round(market_value, 2),
                weight=round(weight * 100, 2),
                sector=stock["sector"],
                last_updated=datetime.now()
            ))
        
        return sorted(holdings, key=lambda x: x.weight, reverse=True)

    def generate_fund(self, fund_id: str) -> Fund:
        """Generate a complete fund with realistic data"""
        template = random.choice(self.fund_templates)
        total_assets = random.uniform(50_000_000, 2_000_000_000)  # $50M to $2B
        inception_date = datetime.now() - timedelta(days=random.randint(365, 3650))  # 1-10 years old
        
        performance = self.generate_performance_history(365)
        holdings = self.generate_holdings(template["type"], total_assets)
        
        return Fund(
            fund_id=fund_id,
            name=template["name"],
            fund_type=template["type"],
            description=f"A professionally managed {template['type'].value} fund focusing on long-term growth and capital appreciation.",
            total_assets=total_assets,
            inception_date=inception_date,
            expense_ratio=random.uniform(0.5, 1.5),  # 0.5% to 1.5%
            manager_name=template["manager"],
            holdings=holdings,
            performance=performance
        )

    def get_fund_summary(self, fund: Fund) -> FundSummary:
        """Generate fund summary from fund data"""
        performance = fund.performance
        latest_nav = performance[-1].value if performance else 100.0
        daily_return = performance[-1].daily_return if performance else 0.0
        
        # Calculate YTD return
        year_start = datetime(datetime.now().year, 1, 1)
        ytd_performance = [p for p in performance if datetime.strptime(p.date, "%Y-%m-%d") >= year_start]
        if ytd_performance and len(ytd_performance) > 1:
            ytd_return = ((ytd_performance[-1].value - ytd_performance[0].value) / ytd_performance[0].value) * 100
        else:
            ytd_return = daily_return

        # Calculate 1-year return
        one_year_ago = datetime.now() - timedelta(days=365)
        one_year_performance = [p for p in performance if datetime.strptime(p.date, "%Y-%m-%d") >= one_year_ago]
        if one_year_performance and len(one_year_performance) > 1:
            one_year_return = ((one_year_performance[-1].value - one_year_performance[0].value) / one_year_performance[0].value) * 100
        else:
            one_year_return = ytd_return
        
        return FundSummary(
            fund_id=fund.fund_id,
            name=fund.name,
            fund_type=fund.fund_type,
            total_assets=fund.total_assets,
            current_nav=latest_nav,
            daily_return=daily_return,
            ytd_return=round(ytd_return, 2),
            one_year_return=round(one_year_return, 2),
            holdings_count=len(fund.holdings)
        )

    def generate_peer_comparison(self, fund: Fund, num_peers: int = 5) -> List[PeerComparison]:
        """Generate peer comparison data"""
        peers = []
        fund_summary = self.get_fund_summary(fund)
        
        for i in range(num_peers):
            # Generate peer performance relative to our fund
            ytd_variance = random.uniform(-5, 5)  # +/- 5% variance
            one_year_variance = random.uniform(-8, 8)  # +/- 8% variance
            
            peers.append(PeerComparison(
                fund_id=f"peer_{i+1}",
                fund_name=f"Competitor {fund.fund_type.value.title()} Fund {i+1}",
                ytd_return=round(fund_summary.ytd_return + ytd_variance, 2),
                one_year_return=round(fund_summary.one_year_return + one_year_variance, 2),
                expense_ratio=round(random.uniform(0.4, 2.0), 2),
                total_assets=random.uniform(30_000_000, 3_000_000_000),
                sharpe_ratio=round(random.uniform(0.5, 2.5), 2)
            ))
        
        return peers

# Global instance
data_service = MockDataService()