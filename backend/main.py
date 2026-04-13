"""
FastAPI backend for Quant Analyzer.

Provides REST API endpoints for quantitative trading analysis.
"""

import logging
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from data_processor import load_and_process
from quant_analysis import (
    analyze_by_stock,
    analyze_by_time,
    calculate_performance_metrics,
    get_drawdown_series,
    get_equity_curve,
    get_return_distribution,
)

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Quant Analyzer API",
    description="API for quantitative trading performance analysis",
    version="1.0.0",
)

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global DataFrame cache
df_cache = {}


# ---------------------------------------------------------------------------
# Helper functions
# ---------------------------------------------------------------------------

def get_data():
    """Load and cache trading data."""
    if "trades" not in df_cache:
        try:
            df_cache["trades"] = load_and_process()
            logger.info(f"Loaded {len(df_cache['trades'])} trades")
        except Exception as e:
            logger.error(f"Failed to load data: {e}")
            raise HTTPException(status_code=500, detail=f"Failed to load trading data: {str(e)}")
    return df_cache["trades"]


# ---------------------------------------------------------------------------
# API Endpoints
# ---------------------------------------------------------------------------

@app.get("/")
async def root():
    """Root endpoint with API info."""
    return {
        "name": "Quant Analyzer API",
        "version": "1.0.0",
        "description": "Quantitative trading performance analysis for IDX",
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    try:
        df = get_data()
        return {
            "status": "healthy",
            "total_trades": len(df),
            "date_range": {
                "start": df["trade_date"].min().isoformat() if len(df) > 0 else None,
                "end": df["trade_date"].max().isoformat() if len(df) > 0 else None,
            }
        }
    except Exception as e:
        return {"status": "unhealthy", "error": str(e)}


@app.get("/api/metrics")
async def get_metrics():
    """Get overall performance metrics."""
    try:
        df = get_data()
        metrics = calculate_performance_metrics(df)
        return metrics
    except Exception as e:
        logger.error(f"Error calculating metrics: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/trades")
async def get_trades(
    ticker: Optional[str] = Query(None, description="Filter by stock ticker"),
    outcome: Optional[str] = Query(None, description="Filter by outcome (win/loss/breakeven)"),
    start_date: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    limit: int = Query(100, ge=1, le=1000, description="Max records to return"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
):
    """Get trade history with filtering and pagination."""
    try:
        df = get_data()
        filtered_df = df.copy()
        
        # Apply filters
        if ticker:
            filtered_df = filtered_df[filtered_df["ticker"] == ticker.upper()]
        
        if outcome:
            filtered_df = filtered_df[filtered_df["outcome"] == outcome.lower()]
        
        if start_date:
            filtered_df = filtered_df[filtered_df["trade_date"] >= start_date]
        
        if end_date:
            filtered_df = filtered_df[filtered_df["trade_date"] <= end_date]
        
        # Sort by date descending (most recent first)
        filtered_df = filtered_df.sort_values("trade_date", ascending=False)
        
        # Paginate
        total = len(filtered_df)
        paginated_df = filtered_df.iloc[offset:offset + limit]
        
        # Convert to list of dicts
        trades = []
        for _, row in paginated_df.iterrows():
            trade = {}
            for col in paginated_df.columns:
                value = row[col]
                # Handle datetime serialization
                if hasattr(value, 'isoformat'):
                    trade[col] = value.isoformat()
                # Handle pandas nullable types
                elif hasattr(value, 'item'):
                    trade[col] = value.item()
                else:
                    trade[col] = value
            trades.append(trade)
        
        return {
            "total": total,
            "limit": limit,
            "offset": offset,
            "trades": trades,
        }
    except Exception as e:
        logger.error(f"Error fetching trades: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/stocks")
async def get_stock_analysis():
    """Get performance analysis by stock ticker."""
    try:
        df = get_data()
        stock_data = analyze_by_stock(df)
        return {"stocks": stock_data}
    except Exception as e:
        logger.error(f"Error analyzing stocks: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/time-analysis")
async def get_time_analysis(
    freq: str = Query("M", description="Frequency: D (daily), W (weekly), M (monthly)"),
):
    """Get performance analysis by time period."""
    try:
        df = get_data()
        time_data = analyze_by_time(df, freq=freq)
        return {"frequency": freq, "periods": time_data}
    except Exception as e:
        logger.error(f"Error analyzing time periods: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/equity-curve")
async def get_equity_curve_data():
    """Get equity curve data for visualization."""
    try:
        df = get_data()
        equity_curve = get_equity_curve(df)
        return {"equity_curve": equity_curve}
    except Exception as e:
        logger.error(f"Error generating equity curve: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/drawdown")
async def get_drawdown_data():
    """Get drawdown series for visualization."""
    try:
        df = get_data()
        drawdown = get_drawdown_series(df)
        return {"drawdown": drawdown}
    except Exception as e:
        logger.error(f"Error generating drawdown data: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/return-distribution")
async def get_return_dist_data(
    bins: int = Query(20, ge=5, le=50, description="Number of histogram bins"),
):
    """Get return distribution for histogram."""
    try:
        df = get_data()
        distribution = get_return_distribution(df, bins=bins)
        return distribution
    except Exception as e:
        logger.error(f"Error calculating return distribution: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/available-tickers")
async def get_available_tickers():
    """Get list of all available stock tickers."""
    try:
        df = get_data()
        tickers = sorted(df["ticker"].unique().tolist())
        return {"tickers": tickers}
    except Exception as e:
        logger.error(f"Error fetching tickers: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# Run with: uvicorn backend.main:app --reload
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
