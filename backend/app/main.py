from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
import os
from app.api.routes import router
from app.services.scheduler import scheduler

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting Portfolio Manager API...")
    try:
        await scheduler.start()
        logger.info("Background services started successfully")
    except Exception as e:
        logger.error(f"Failed to start background services: {e}")
    
    yield
    
    # Shutdown
    logger.info("Shutting down Portfolio Manager API...")
    try:
        await scheduler.stop()
        logger.info("Background services stopped successfully")
    except Exception as e:
        logger.error(f"Error stopping background services: {e}")

app = FastAPI(
    title="Portfolio Manager API",
    description="API for managing portfolio funds with real-time stock data",
    version="2.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://frontend:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(router, prefix="/api/v1")

@app.get("/")
async def root():
    return {
        "message": "Portfolio Manager API", 
        "version": "2.0.0",
        "features": ["real-time stock data", "fund performance tracking", "peer analysis"],
        "data_source": "Yahoo Finance"
    }

@app.get("/api/v1/system/refresh")
async def manual_refresh():
    """Manually trigger stock data refresh"""
    try:
        await scheduler.refresh_now()
        return {"status": "success", "message": "Stock data refreshed successfully"}
    except Exception as e:
        logger.error(f"Manual refresh failed: {e}")
        return {"status": "error", "message": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)