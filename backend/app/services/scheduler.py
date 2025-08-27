import asyncio
import logging
from datetime import datetime, timedelta
from typing import Optional
from app.services.real_data_service import real_data_service
import os

logger = logging.getLogger(__name__)

class StockDataScheduler:
    def __init__(self):
        self.refresh_interval = int(os.getenv("STOCK_DATA_REFRESH_MINUTES", "15")) * 60  # Convert to seconds
        self.enable_real_time = os.getenv("ENABLE_REAL_TIME_DATA", "true").lower() == "true"
        self._task: Optional[asyncio.Task] = None
        self._running = False
        
    async def start(self):
        """Start the background data refresh task"""
        if not self.enable_real_time:
            logger.info("Real-time data refresh is disabled")
            return
            
        if self._task and not self._task.done():
            logger.warning("Scheduler already running")
            return
            
        self._running = True
        self._task = asyncio.create_task(self._refresh_loop())
        logger.info(f"Started stock data refresh scheduler (interval: {self.refresh_interval}s)")
        
    async def stop(self):
        """Stop the background data refresh task"""
        self._running = False
        if self._task and not self._task.done():
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
        logger.info("Stopped stock data refresh scheduler")
        
    async def _refresh_loop(self):
        """Background loop to refresh stock data"""
        while self._running:
            try:
                logger.info("Refreshing stock data...")
                await real_data_service.refresh_stock_data()
                logger.info("Stock data refresh completed")
                
                # Wait for next refresh interval
                await asyncio.sleep(self.refresh_interval)
                
            except asyncio.CancelledError:
                logger.info("Stock data refresh task cancelled")
                break
            except Exception as e:
                logger.error(f"Error in stock data refresh: {e}")
                # Wait a shorter time on error before retrying
                await asyncio.sleep(min(300, self.refresh_interval))  # Max 5 minutes on error
                
    async def refresh_now(self):
        """Trigger an immediate data refresh"""
        try:
            await real_data_service.refresh_stock_data()
            logger.info("Manual stock data refresh completed")
        except Exception as e:
            logger.error(f"Manual refresh failed: {e}")
            raise

# Global scheduler instance
scheduler = StockDataScheduler()