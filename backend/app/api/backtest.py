"""
Backtesting engine — simulates strategy on historical OHLCV data.
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from ..api.auth import get_current_user, require_pro
from ..models.user import UserInDB
from ..services.market_service import get_ohlcv
from ..ml.signal_engine import generate_signal
import numpy as np
from datetime import datetime

router = APIRouter(prefix="/backtest", tags=["backtest"])


class BacktestRequest(BaseModel):
    symbol: str
    strategy: str
    startDate: str
    endDate: str
    initialCapital: float = 10000


@router.post("/run")
async def run_backtest(body: BacktestRequest, user: UserInDB = Depends(get_current_user)):
    """Run backtest simulation."""
    if user.plan != "pro":
        # Free users get limited backtest
        if body.initialCapital > 5000:
            raise HTTPException(403, "Upgrade to Pro for unlimited backtesting capital")

    symbol = body.symbol.upper()
    ohlcv = await get_ohlcv(symbol, "1h", 720)  # ~30 days of hourly data

    if len(ohlcv) < 60:
        raise HTTPException(400, "Insufficient data for backtesting")

    # Simple simulation: generate signals on rolling windows
    capital = body.initialCapital
    position = 0.0
    entry_price = 0.0
    entry_date = ""
    trades = []
    equity_curve = [{"time": datetime.utcfromtimestamp(ohlcv[0]["time"]).strftime("%b %d"), "value": capital}]

    window = 50
    for i in range(window, len(ohlcv), 4):  # Check every 4 bars for speed
        window_data = ohlcv[max(0, i - window):i]
        result = generate_signal(window_data)
        current_bar = ohlcv[i]
        current_price = current_bar["close"]
        current_time = datetime.utcfromtimestamp(current_bar["time"]).strftime("%b %d %H:%M")

        if result.signal == "BUY" and result.confidence >= 60 and position == 0:
            # Enter long
            position = capital / current_price
            entry_price = current_price
            entry_date = current_time
            capital = 0

        elif result.signal == "SELL" and result.confidence >= 60 and position > 0:
            # Exit long
            exit_value = position * current_price
            pnl = exit_value - (position * entry_price)
            pnl_pct = (current_price - entry_price) / entry_price * 100

            trades.append({
                "entryDate": entry_date,
                "exitDate": current_time,
                "entryPrice": round(entry_price, 4),
                "exitPrice": round(current_price, 4),
                "signal": "BUY",
                "pnl": round(pnl, 2),
                "pnlPercent": round(pnl_pct, 2),
            })
            capital = exit_value
            position = 0

        current_total = capital if position == 0 else position * current_price
        equity_curve.append({
            "time": datetime.utcfromtimestamp(current_bar["time"]).strftime("%b %d"),
            "value": round(current_total, 2)
        })

    # Close open position
    if position > 0:
        final_price = ohlcv[-1]["close"]
        capital = position * final_price
        position = 0

    # Metrics
    total_trades = len(trades)
    wins = [t for t in trades if t["pnl"] > 0]
    win_rate = (len(wins) / total_trades * 100) if total_trades > 0 else 0
    total_return = ((capital - body.initialCapital) / body.initialCapital) * 100

    equity_values = [e["value"] for e in equity_curve]
    max_drawdown = 0.0
    peak = equity_values[0]
    for v in equity_values:
        if v > peak:
            peak = v
        dd = (peak - v) / peak * 100
        if dd > max_drawdown:
            max_drawdown = dd

    # Sharpe ratio (simplified)
    if len(trades) > 1:
        rets = np.array([t["pnlPercent"] for t in trades])
        sharpe = float(np.mean(rets) / np.std(rets) * np.sqrt(252)) if np.std(rets) > 0 else 0
    else:
        sharpe = 0.0

    return {
        "symbol": symbol,
        "strategy": body.strategy,
        "startDate": body.startDate,
        "endDate": body.endDate,
        "totalTrades": total_trades,
        "winRate": round(win_rate, 1),
        "totalReturn": round(total_return, 2),
        "maxDrawdown": round(max_drawdown, 2),
        "sharpeRatio": round(sharpe, 2),
        "finalCapital": round(capital, 2),
        "trades": trades[-20:],  # last 20 trades
        "equityCurve": equity_curve[::4],  # downsample for response size
    }
