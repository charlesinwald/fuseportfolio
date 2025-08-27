from fastapi import APIRouter, HTTPException
from typing import List, Optional
from app.models import Fund, FundSummary, DashboardData, PeerComparison
from app.services.real_data_service import real_data_service
import redis
import json
import asyncio
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

# Simple in-memory cache for demo purposes
funds_cache = {}

async def get_or_create_fund(fund_id: str) -> Optional[Fund]:
    """Get fund from cache or create new one with real data"""
    if fund_id not in funds_cache:
        try:
            fund = await real_data_service.generate_fund(fund_id)
            if fund:
                funds_cache[fund_id] = fund
            else:
                logger.error(f"Failed to generate fund {fund_id}")
                return None
        except Exception as e:
            logger.error(f"Error creating fund {fund_id}: {e}")
            return None
    return funds_cache[fund_id]

@router.get("/dashboard", response_model=DashboardData)
async def get_dashboard():
    """Get dashboard overview data"""
    try:
        # Generate some sample funds if none exist
        fund_ids = ["fund_1", "fund_2", "fund_3", "fund_4", "fund_5", "fund_6"]
        
        fund_summaries = []
        total_aum = 0
        best_performer_return = float('-inf')
        worst_performer_return = float('inf')
        best_performer = ""
        worst_performer = ""
        
        # Process funds concurrently
        tasks = [get_or_create_fund(fund_id) for fund_id in fund_ids]
        funds = await asyncio.gather(*tasks, return_exceptions=True)
        
        for fund_id, fund in zip(fund_ids, funds):
            if isinstance(fund, Exception):
                logger.error(f"Error with fund {fund_id}: {fund}")
                continue
            if not fund:
                logger.warning(f"Fund {fund_id} is None")
                continue
                
            summary = real_data_service.get_fund_summary(fund)
            fund_summaries.append(summary)
            total_aum += fund.total_assets
            
            if summary.ytd_return > best_performer_return:
                best_performer_return = summary.ytd_return
                best_performer = summary.name
                
            if summary.ytd_return < worst_performer_return:
                worst_performer_return = summary.ytd_return
                worst_performer = summary.name
        
        if not fund_summaries:
            raise HTTPException(status_code=500, detail="Failed to generate fund data")
        
        return DashboardData(
            total_aum=total_aum,
            total_funds=len(fund_summaries),
            best_performer=best_performer,
            worst_performer=worst_performer,
            fund_summaries=fund_summaries
        )
    except Exception as e:
        logger.error(f"Dashboard error: {e}")
        raise HTTPException(status_code=500, detail="Failed to load dashboard data")

@router.get("/funds", response_model=List[FundSummary])
async def get_funds():
    """Get all funds summary"""
    try:
        fund_ids = ["fund_1", "fund_2", "fund_3", "fund_4", "fund_5", "fund_6"]
        summaries = []
        
        tasks = [get_or_create_fund(fund_id) for fund_id in fund_ids]
        funds = await asyncio.gather(*tasks, return_exceptions=True)
        
        for fund in funds:
            if isinstance(fund, Exception) or not fund:
                continue
            summary = real_data_service.get_fund_summary(fund)
            summaries.append(summary)
        
        return summaries
    except Exception as e:
        logger.error(f"Get funds error: {e}")
        raise HTTPException(status_code=500, detail="Failed to load funds")

@router.get("/funds/{fund_id}", response_model=Fund)
async def get_fund(fund_id: str):
    """Get detailed fund information"""
    try:
        fund = await get_or_create_fund(fund_id)
        if not fund:
            raise HTTPException(status_code=404, detail=f"Fund {fund_id} not found")
        return fund
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get fund error: {e}")
        raise HTTPException(status_code=500, detail=f"Error retrieving fund {fund_id}")

@router.get("/funds/{fund_id}/performance")
async def get_fund_performance(fund_id: str, days: Optional[int] = 90):
    """Get fund performance data"""
    try:
        fund = await get_or_create_fund(fund_id)
        if not fund:
            raise HTTPException(status_code=404, detail=f"Fund {fund_id} not found")
        
        # Return last N days of performance
        performance = fund.performance[-days:] if days else fund.performance
        return {
            "fund_id": fund_id,
            "fund_name": fund.name,
            "performance": performance
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get performance error: {e}")
        raise HTTPException(status_code=500, detail=f"Error retrieving performance for {fund_id}")

@router.get("/funds/{fund_id}/holdings")
async def get_fund_holdings(fund_id: str):
    """Get fund holdings"""
    try:
        fund = await get_or_create_fund(fund_id)
        if not fund:
            raise HTTPException(status_code=404, detail=f"Fund {fund_id} not found")
        
        return {
            "fund_id": fund_id,
            "fund_name": fund.name,
            "total_assets": fund.total_assets,
            "holdings": fund.holdings
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get holdings error: {e}")
        raise HTTPException(status_code=500, detail=f"Error retrieving holdings for {fund_id}")

@router.get("/funds/{fund_id}/peers", response_model=List[PeerComparison])
async def get_fund_peers(fund_id: str):
    """Get peer comparison for a fund"""
    try:
        fund = await get_or_create_fund(fund_id)
        if not fund:
            raise HTTPException(status_code=404, detail=f"Fund {fund_id} not found")
        
        peers = real_data_service.generate_peer_comparison(fund)
        
        # Add our fund to the comparison
        fund_summary = real_data_service.get_fund_summary(fund)
        our_fund = PeerComparison(
            fund_id=fund.fund_id,
            fund_name=fund.name + " (Our Fund)",
            ytd_return=fund_summary.ytd_return,
            one_year_return=fund_summary.one_year_return,
            expense_ratio=fund.expense_ratio,
            total_assets=fund.total_assets,
            sharpe_ratio=1.8  # Mock sharpe ratio
        )
        
        return [our_fund] + peers
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get peers error: {e}")
        raise HTTPException(status_code=500, detail=f"Error retrieving peers for {fund_id}")

@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "portfolio-manager-api"}