from fastapi import APIRouter, HTTPException
from typing import List, Optional
from app.models import Fund, FundSummary, DashboardData, PeerComparison
from app.services.data_service import data_service
import redis
import json

router = APIRouter()

# Simple in-memory cache for demo purposes
funds_cache = {}

def get_or_create_fund(fund_id: str) -> Fund:
    """Get fund from cache or create new one"""
    if fund_id not in funds_cache:
        funds_cache[fund_id] = data_service.generate_fund(fund_id)
    return funds_cache[fund_id]

@router.get("/dashboard", response_model=DashboardData)
async def get_dashboard():
    """Get dashboard overview data"""
    # Generate some sample funds if none exist
    fund_ids = ["fund_1", "fund_2", "fund_3", "fund_4", "fund_5", "fund_6"]
    
    fund_summaries = []
    total_aum = 0
    best_performer_return = float('-inf')
    worst_performer_return = float('inf')
    best_performer = ""
    worst_performer = ""
    
    for fund_id in fund_ids:
        fund = get_or_create_fund(fund_id)
        summary = data_service.get_fund_summary(fund)
        fund_summaries.append(summary)
        total_aum += fund.total_assets
        
        if summary.ytd_return > best_performer_return:
            best_performer_return = summary.ytd_return
            best_performer = summary.name
            
        if summary.ytd_return < worst_performer_return:
            worst_performer_return = summary.ytd_return
            worst_performer = summary.name
    
    return DashboardData(
        total_aum=total_aum,
        total_funds=len(fund_summaries),
        best_performer=best_performer,
        worst_performer=worst_performer,
        fund_summaries=fund_summaries
    )

@router.get("/funds", response_model=List[FundSummary])
async def get_funds():
    """Get all funds summary"""
    fund_ids = ["fund_1", "fund_2", "fund_3", "fund_4", "fund_5", "fund_6"]
    summaries = []
    
    for fund_id in fund_ids:
        fund = get_or_create_fund(fund_id)
        summary = data_service.get_fund_summary(fund)
        summaries.append(summary)
    
    return summaries

@router.get("/funds/{fund_id}", response_model=Fund)
async def get_fund(fund_id: str):
    """Get detailed fund information"""
    try:
        fund = get_or_create_fund(fund_id)
        return fund
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Fund {fund_id} not found")

@router.get("/funds/{fund_id}/performance")
async def get_fund_performance(fund_id: str, days: Optional[int] = 90):
    """Get fund performance data"""
    try:
        fund = get_or_create_fund(fund_id)
        # Return last N days of performance
        performance = fund.performance[-days:] if days else fund.performance
        return {
            "fund_id": fund_id,
            "fund_name": fund.name,
            "performance": performance
        }
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Fund {fund_id} not found")

@router.get("/funds/{fund_id}/holdings")
async def get_fund_holdings(fund_id: str):
    """Get fund holdings"""
    try:
        fund = get_or_create_fund(fund_id)
        return {
            "fund_id": fund_id,
            "fund_name": fund.name,
            "total_assets": fund.total_assets,
            "holdings": fund.holdings
        }
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Fund {fund_id} not found")

@router.get("/funds/{fund_id}/peers", response_model=List[PeerComparison])
async def get_fund_peers(fund_id: str):
    """Get peer comparison for a fund"""
    try:
        fund = get_or_create_fund(fund_id)
        peers = data_service.generate_peer_comparison(fund)
        
        # Add our fund to the comparison
        fund_summary = data_service.get_fund_summary(fund)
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
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Fund {fund_id} not found")

@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "portfolio-manager-api"}