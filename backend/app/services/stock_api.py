import asyncio
import aiohttp
import yfinance as yf
import pandas as pd
import numpy as np
from typing import Dict, List, Optional, Tuple
from datetime import datetime, timedelta
import os
from dataclasses import dataclass
import logging

logger = logging.getLogger(__name__)

@dataclass
class StockData:
    ticker: str
    name: str
    price: float
    sector: str
    market_cap: Optional[float] = None
    pe_ratio: Optional[float] = None
    dividend_yield: Optional[float] = None

@dataclass 
class HistoricalPrice:
    date: str
    open: float
    high: float
    low: float
    close: float
    volume: int

class StockAPIService:
    def __init__(self):
        self.alpha_vantage_key = os.getenv("ALPHA_VANTAGE_API_KEY")
        self.cache_duration = 300  # 5 minutes cache
        self._stock_cache = {}
        self._price_cache = {}
        
        # Major NYSE stocks with their sectors
        self.stock_universe = {
            "AAPL": {"name": "Apple Inc.", "sector": "Technology"},
            "MSFT": {"name": "Microsoft Corporation", "sector": "Technology"}, 
            "GOOGL": {"name": "Alphabet Inc.", "sector": "Technology"},
            "AMZN": {"name": "Amazon.com Inc.", "sector": "Consumer Discretionary"},
            "TSLA": {"name": "Tesla Inc.", "sector": "Consumer Discretionary"},
            "JPM": {"name": "JPMorgan Chase & Co.", "sector": "Financials"},
            "JNJ": {"name": "Johnson & Johnson", "sector": "Healthcare"},
            "V": {"name": "Visa Inc.", "sector": "Financials"},
            "PG": {"name": "Procter & Gamble Co.", "sector": "Consumer Staples"},
            "UNH": {"name": "UnitedHealth Group Inc.", "sector": "Healthcare"},
            "HD": {"name": "The Home Depot Inc.", "sector": "Consumer Discretionary"},
            "MA": {"name": "Mastercard Inc.", "sector": "Financials"},
            "DIS": {"name": "The Walt Disney Company", "sector": "Communication Services"},
            "NVDA": {"name": "NVIDIA Corporation", "sector": "Technology"},
            "NFLX": {"name": "Netflix Inc.", "sector": "Communication Services"},
            "KO": {"name": "The Coca-Cola Company", "sector": "Consumer Staples"},
            "PFE": {"name": "Pfizer Inc.", "sector": "Healthcare"},
            "XOM": {"name": "Exxon Mobil Corporation", "sector": "Energy"},
            "BAC": {"name": "Bank of America Corp.", "sector": "Financials"},
            "WMT": {"name": "Walmart Inc.", "sector": "Consumer Staples"},
            "INTC": {"name": "Intel Corporation", "sector": "Technology"},
            "CRM": {"name": "Salesforce Inc.", "sector": "Technology"},
            "ADBE": {"name": "Adobe Inc.", "sector": "Technology"},
            "LLY": {"name": "Eli Lilly and Company", "sector": "Healthcare"}
        }

    async def get_stock_price(self, ticker: str) -> Optional[float]:
        """Get current stock price using yfinance"""
        try:
            cache_key = f"price_{ticker}"
            if cache_key in self._price_cache:
                cached_time, cached_price = self._price_cache[cache_key]
                if (datetime.now() - cached_time).seconds < self.cache_duration:
                    return cached_price

            # Use yfinance for real-time price
            stock = yf.Ticker(ticker)
            info = stock.info
            
            # Try different price fields
            price = info.get('currentPrice') or info.get('regularMarketPrice') or info.get('previousClose')
            
            if price:
                self._price_cache[cache_key] = (datetime.now(), price)
                return float(price)
            
            # Fallback to historical data if real-time fails
            hist = stock.history(period="1d")
            if not hist.empty:
                price = hist['Close'].iloc[-1]
                self._price_cache[cache_key] = (datetime.now(), price)
                return float(price)
                
        except Exception as e:
            logger.error(f"Error fetching price for {ticker}: {e}")
            
        return None

    async def get_stock_data(self, ticker: str) -> Optional[StockData]:
        """Get comprehensive stock data"""
        try:
            cache_key = f"stock_{ticker}"
            if cache_key in self._stock_cache:
                cached_time, cached_data = self._stock_cache[cache_key]
                if (datetime.now() - cached_time).seconds < self.cache_duration:
                    return cached_data

            stock = yf.Ticker(ticker)
            info = stock.info
            
            # Get stock info from our universe or yfinance
            stock_info = self.stock_universe.get(ticker, {})
            name = stock_info.get("name") or info.get("longName") or info.get("shortName") or ticker
            sector = stock_info.get("sector") or info.get("sector") or "Unknown"
            
            price = await self.get_stock_price(ticker)
            if not price:
                return None
                
            stock_data = StockData(
                ticker=ticker,
                name=name,
                price=price,
                sector=sector,
                market_cap=info.get("marketCap"),
                pe_ratio=info.get("trailingPE"),
                dividend_yield=info.get("dividendYield")
            )
            
            self._stock_cache[cache_key] = (datetime.now(), stock_data)
            return stock_data
            
        except Exception as e:
            logger.error(f"Error fetching data for {ticker}: {e}")
            return None

    async def get_multiple_stocks(self, tickers: List[str]) -> Dict[str, StockData]:
        """Get data for multiple stocks concurrently"""
        tasks = [self.get_stock_data(ticker) for ticker in tickers]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        stock_data = {}
        for ticker, result in zip(tickers, results):
            if isinstance(result, StockData):
                stock_data[ticker] = result
            else:
                logger.error(f"Failed to get data for {ticker}: {result}")
                
        return stock_data

    async def get_historical_prices(self, ticker: str, days: int = 365) -> List[HistoricalPrice]:
        """Get historical price data"""
        try:
            stock = yf.Ticker(ticker)
            
            # Calculate date range
            end_date = datetime.now()
            start_date = end_date - timedelta(days=days)
            
            # Get historical data
            hist = stock.history(start=start_date, end=end_date)
            
            if hist.empty:
                return []
                
            historical_prices = []
            for date, row in hist.iterrows():
                historical_prices.append(HistoricalPrice(
                    date=date.strftime("%Y-%m-%d"),
                    open=float(row['Open']),
                    high=float(row['High']),
                    low=float(row['Low']),
                    close=float(row['Close']),
                    volume=int(row['Volume'])
                ))
            
            return historical_prices
            
        except Exception as e:
            logger.error(f"Error fetching historical data for {ticker}: {e}")
            return []

    def get_available_tickers(self, sector: Optional[str] = None) -> List[str]:
        """Get list of available tickers, optionally filtered by sector"""
        if sector:
            return [ticker for ticker, info in self.stock_universe.items() 
                   if info.get("sector", "").lower() == sector.lower()]
        return list(self.stock_universe.keys())

    async def get_market_data_batch(self, tickers: List[str]) -> Dict[str, Dict]:
        """Get market data for a batch of tickers efficiently"""
        try:
            # Use yfinance's download function for batch processing
            data = yf.download(tickers, period="1d", group_by="ticker", progress=False)
            
            result = {}
            for ticker in tickers:
                try:
                    if len(tickers) == 1:
                        ticker_data = data
                    else:
                        ticker_data = data[ticker]
                    
                    if not ticker_data.empty:
                        latest = ticker_data.iloc[-1]
                        stock_info = self.stock_universe.get(ticker, {})
                        
                        result[ticker] = {
                            "price": float(latest['Close']),
                            "name": stock_info.get("name", ticker),
                            "sector": stock_info.get("sector", "Unknown"),
                            "volume": int(latest['Volume']),
                            "change": float(latest['Close'] - latest['Open']),
                            "change_percent": float((latest['Close'] - latest['Open']) / latest['Open'] * 100)
                        }
                except Exception as e:
                    logger.error(f"Error processing data for {ticker}: {e}")
                    continue
                    
            return result
            
        except Exception as e:
            logger.error(f"Error in batch market data fetch: {e}")
            return {}

# Global instance
stock_api = StockAPIService()