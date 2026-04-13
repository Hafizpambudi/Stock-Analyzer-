"""
Quantitative analysis functions for IDX trading performance.

Computes key metrics: win rate, Sharpe ratio, maximum drawdown,
profit factor, expectancy, VaR, Kelly criterion, and more.
"""

import logging
from typing import Any, Dict, List

import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)


def calculate_performance_metrics(df: pd.DataFrame) -> Dict[str, Any]:
    """Calculate comprehensive performance metrics from trade data."""
    
    if df.empty:
        return {}
    
    returns = df["return_pct"].fillna(0)
    pnl = df["pnl_gross"].fillna(0)
    
    # Basic metrics
    total_trades = len(df)
    winning_trades = len(df[df["outcome"] == "win"])
    losing_trades = len(df[df["outcome"] == "loss"])
    breakeven_trades = len(df[df["outcome"] == "breakeven"])
    
    win_rate = winning_trades / total_trades if total_trades > 0 else 0
    
    # PnL metrics
    total_pnl = pnl.sum()
    avg_win = pnl[pnl > 0].mean() if len(pnl[pnl > 0]) > 0 else 0
    avg_loss = pnl[pnl < 0].mean() if len(pnl[pnl < 0]) > 0 else 0
    
    gross_profit = pnl[pnl > 0].sum() if len(pnl[pnl > 0]) > 0 else 0
    gross_loss = abs(pnl[pnl < 0].sum()) if len(pnl[pnl < 0]) > 0 else 0
    
    profit_factor = gross_profit / gross_loss if gross_loss > 0 else float('inf')
    
    # Expectancy
    expectancy = (win_rate * avg_win) + ((1 - win_rate) * avg_loss) if total_trades > 0 else 0
    
    # Return metrics
    avg_return = returns.mean()
    std_return = returns.std()
    best_trade = returns.max()
    worst_trade = returns.min()
    
    # Cumulative return
    cumulative_return = df["cumulative_return_pct"].iloc[-1] if len(df) > 0 else 0
    
    # Sharpe Ratio (annualized, assuming 252 trading days)
    # Convert percentage returns to decimal
    daily_returns = returns / 100
    sharpe_ratio = (daily_returns.mean() / daily_returns.std() * np.sqrt(252)) if daily_returns.std() > 0 else 0
    
    # Maximum Drawdown
    max_drawdown = calculate_max_drawdown(df)
    
    # Value at Risk (95% confidence)
    var_95 = np.percentile(returns, 5) if len(returns) > 0 else 0
    
    # Conditional VaR (Expected Shortfall)
    conditional_var = returns[returns <= var_95].mean() if len(returns[returns <= var_95]) > 0 else var_95
    
    # Kelly Criterion
    kelly_fraction = calculate_kelly_criterion(df)
    
    # Average trade value
    avg_trade_value = df["trade_value_idr"].mean() if "trade_value_idr" in df.columns else 0
    
    # Total traded volume
    total_volume = df["trade_value_idr"].sum() if "trade_value_idr" in df.columns else 0
    
    return {
        "total_trades": int(total_trades),
        "winning_trades": int(winning_trades),
        "losing_trades": int(losing_trades),
        "breakeven_trades": int(breakeven_trades),
        "win_rate": float(win_rate) if pd.notna(win_rate) else 0.0,
        "total_pnl": float(total_pnl) if pd.notna(total_pnl) else 0.0,
        "gross_profit": float(gross_profit) if pd.notna(gross_profit) else 0.0,
        "gross_loss": float(gross_loss) if pd.notna(gross_loss) else 0.0,
        "avg_win": float(avg_win) if pd.notna(avg_win) else 0.0,
        "avg_loss": float(avg_loss) if pd.notna(avg_loss) else 0.0,
        "profit_factor": float(profit_factor) if pd.notna(profit_factor) and not np.isinf(profit_factor) else 0.0,
        "expectancy": float(expectancy) if pd.notna(expectancy) else 0.0,
        "avg_return_pct": float(avg_return) if pd.notna(avg_return) else 0.0,
        "std_return_pct": float(std_return) if pd.notna(std_return) else 0.0,
        "best_trade_pct": float(best_trade) if pd.notna(best_trade) else 0.0,
        "worst_trade_pct": float(worst_trade) if pd.notna(worst_trade) else 0.0,
        "cumulative_return_pct": float(cumulative_return) if pd.notna(cumulative_return) else 0.0,
        "sharpe_ratio": float(sharpe_ratio) if pd.notna(sharpe_ratio) else 0.0,
        "max_drawdown_pct": float(max_drawdown) if pd.notna(max_drawdown) else 0.0,
        "var_95": float(var_95) if pd.notna(var_95) else 0.0,
        "conditional_var_95": float(conditional_var) if pd.notna(conditional_var) else 0.0,
        "kelly_fraction": float(kelly_fraction) if pd.notna(kelly_fraction) else 0.0,
        "avg_trade_value_idr": float(avg_trade_value) if pd.notna(avg_trade_value) else 0.0,
        "total_volume_idr": float(total_volume) if pd.notna(total_volume) else 0.0,
    }


def calculate_max_drawdown(df: pd.DataFrame) -> float:
    """Calculate maximum drawdown percentage from cumulative returns."""
    
    if df.empty or "cumulative_return_pct" not in df.columns:
        return 0.0
    
    # Calculate equity curve from cumulative returns
    equity_curve = 1 + df["cumulative_return_pct"] / 100
    
    # Calculate running maximum
    running_max = equity_curve.cummax()
    
    # Calculate drawdown
    drawdown = (equity_curve - running_max) / running_max
    
    # Maximum drawdown (most negative value)
    max_dd = drawdown.min() * 100  # Convert to percentage
    
    return float(max_dd)


def calculate_kelly_criterion(df: pd.DataFrame) -> float:
    """
    Calculate Kelly Criterion fraction for optimal position sizing.
    
    Kelly % = W - [(1 - W) / R]
    Where:
        W = Win probability
        R = Win/Loss ratio (avg win / avg loss)
    """
    
    if df.empty:
        return 0.0
    
    pnl = df["pnl_gross"].fillna(0)
    total_trades = len(pnl)
    winning_trades = len(pnl[pnl > 0])
    
    win_rate = winning_trades / total_trades if total_trades > 0 else 0
    
    avg_win = pnl[pnl > 0].mean() if len(pnl[pnl > 0]) > 0 else 0
    avg_loss = abs(pnl[pnl < 0].mean()) if len(pnl[pnl < 0]) > 0 else 0
    
    win_loss_ratio = avg_win / avg_loss if avg_loss > 0 else 0
    
    if win_loss_ratio == 0:
        return 0.0
    
    kelly = win_rate - ((1 - win_rate) / win_loss_ratio)
    
    # Kelly fraction should be between 0 and 1
    kelly = max(0, min(kelly, 1))
    
    return float(kelly)


def analyze_by_stock(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Analyze performance grouped by stock ticker."""
    
    if df.empty:
        return []
    
    results = []

    for ticker, group in df.groupby("ticker"):
        pnl = group["pnl_gross"].fillna(0)
        returns = group["return_pct"].fillna(0)

        total_trades = len(group)
        winning_trades = len(group[group["outcome"] == "win"])
        win_rate = winning_trades / total_trades if total_trades > 0 else 0

        total_pnl = pnl.sum()
        avg_return = returns.mean()
        best_trade = returns.max()
        worst_trade = returns.min()

        gross_profit = pnl[pnl > 0].sum()
        gross_loss = abs(pnl[pnl < 0].sum())
        profit_factor = gross_profit / gross_loss if gross_loss > 0 else 0

        avg_trade_value = group["trade_value_idr"].mean() if "trade_value_idr" in group.columns else 0

        results.append({
            "ticker": str(ticker) if pd.notna(ticker) else "UNKNOWN",
            "company_name": str(group["company_name"].iloc[0]) if pd.notna(group["company_name"].iloc[0]) else "Unknown",
            "total_trades": int(total_trades),
            "winning_trades": int(winning_trades),
            "win_rate": float(win_rate) if pd.notna(win_rate) else 0.0,
            "total_pnl": float(total_pnl) if pd.notna(total_pnl) else 0.0,
            "avg_return_pct": float(avg_return) if pd.notna(avg_return) else 0.0,
            "best_trade_pct": float(best_trade) if pd.notna(best_trade) else 0.0,
            "worst_trade_pct": float(worst_trade) if pd.notna(worst_trade) else 0.0,
            "profit_factor": float(profit_factor) if pd.notna(profit_factor) else 0.0,
            "avg_trade_value_idr": float(avg_trade_value) if pd.notna(avg_trade_value) else 0.0,
        })
    
    # Sort by total PnL descending
    results.sort(key=lambda x: x["total_pnl"], reverse=True)
    
    return results


def analyze_by_time(df: pd.DataFrame, freq: str = "M") -> List[Dict[str, Any]]:
    """Analyze performance by time period (daily, weekly, monthly)."""
    
    if df.empty or "trade_date" not in df.columns:
        return []
    
    df_sorted = df.sort_values("trade_date").copy()
    df_sorted["period"] = df_sorted["trade_date"].dt.to_period(freq)
    
    results = []

    for period, group in df_sorted.groupby("period"):
        pnl = group["pnl_gross"].fillna(0)
        returns = group["return_pct"].fillna(0)

        total_trades = len(group)
        winning_trades = len(group[group["outcome"] == "win"])
        win_rate = winning_trades / total_trades if total_trades > 0 else 0

        total_pnl = pnl.sum()
        avg_return = returns.mean()
        cumulative_return = group["cumulative_return_pct"].iloc[-1] if len(group) > 0 else 0

        results.append({
            "period": str(period),
            "total_trades": int(total_trades),
            "winning_trades": int(winning_trades),
            "win_rate": float(win_rate) if pd.notna(win_rate) else 0.0,
            "total_pnl": float(total_pnl) if pd.notna(total_pnl) else 0.0,
            "avg_return_pct": float(avg_return) if pd.notna(avg_return) else 0.0,
            "cumulative_return_pct": float(cumulative_return) if pd.notna(cumulative_return) else 0.0,
        })

    return results


def get_return_distribution(df: pd.DataFrame, bins: int = 20) -> Dict[str, Any]:
    """Calculate return distribution for histogram."""
    
    if df.empty:
        return {}
    
    returns = df["return_pct"].fillna(0)
    
    hist, bin_edges = np.histogram(returns, bins=bins)
    
    return {
        "counts": hist.tolist(),
        "bin_edges": bin_edges.tolist(),
    }


def get_equity_curve(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Generate equity curve data points."""

    if df.empty:
        return []

    df_sorted = df.sort_values("trade_date").copy()

    equity_curve = []
    for _, row in df_sorted.iterrows():
        # Handle NA/NaN values safely
        return_pct = row["return_pct"]
        cumulative_return = row["cumulative_return_pct"]
        pnl_gross = row["pnl_gross"]
        
        equity_curve.append({
            "trade_date": row["trade_date"].isoformat() if pd.notna(row["trade_date"]) else "",
            "ticker": str(row["ticker"]) if pd.notna(row["ticker"]) else "",
            "return_pct": float(return_pct) if pd.notna(return_pct) else 0.0,
            "cumulative_return_pct": float(cumulative_return) if pd.notna(cumulative_return) else 0.0,
            "pnl_gross": float(pnl_gross) if pd.notna(pnl_gross) else 0.0,
        })

    return equity_curve


def get_drawdown_series(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Generate drawdown series for visualization."""

    if df.empty or "cumulative_return_pct" not in df.columns:
        return []

    df_sorted = df.sort_values("trade_date").copy()

    # Calculate equity curve
    equity_curve = 1 + df_sorted["cumulative_return_pct"] / 100

    # Calculate running maximum
    running_max = equity_curve.cummax()

    # Calculate drawdown
    drawdown = (equity_curve - running_max) / running_max * 100

    drawdown_series = []
    for idx, (date, dd_value) in enumerate(zip(df_sorted["trade_date"], drawdown)):
        drawdown_series.append({
            "trade_date": date.isoformat() if pd.notna(date) else "",
            "drawdown_pct": float(dd_value) if pd.notna(dd_value) else 0.0,
        })

    return drawdown_series
