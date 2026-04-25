from fastapi import APIRouter, Depends
from pydantic import BaseModel
from ..api.auth import get_current_user
from ..models.user import UserInDB
from ..services.market_service import get_ohlcv
from ..ml.signal_engine import generate_signal, compute_rsi, compute_macd, compute_sma, compute_bollinger_bands
import numpy as np

router = APIRouter(prefix="/analysis", tags=["analysis"])


class AnalyzeRequest(BaseModel):
    symbol: str


@router.post("/analyze")
async def analyze_symbol(body: AnalyzeRequest, user: UserInDB = Depends(get_current_user)):
    """Full analysis: signal + indicators + patterns + support/resistance."""
    symbol = body.symbol.upper()
    ohlcv = await get_ohlcv(symbol, "1h", 200)

    if not ohlcv:
        return {"error": "Unable to fetch data for this symbol"}

    closes = np.array([c["close"] for c in ohlcv], dtype=float)
    highs = np.array([c["high"] for c in ohlcv], dtype=float)
    lows = np.array([c["low"] for c in ohlcv], dtype=float)
    current_price = closes[-1]

    # Compute indicators
    rsi_arr = compute_rsi(closes)
    macd_line, signal_line, histogram = compute_macd(closes)
    ma20_arr = compute_sma(closes, 20)
    ma50_arr = compute_sma(closes, 50)
    ma200_arr = compute_sma(closes, 200)
    bb_upper, bb_middle, bb_lower = compute_bollinger_bands(closes)

    def last(arr): return float(arr[-1]) if not np.isnan(arr[-1]) else 0.0

    # Signal
    signal_result = generate_signal(ohlcv)

    # Support / Resistance (simplified: pivot points)
    def find_support_resistance(prices, window=10) -> list[dict]:
        levels = []
        for i in range(window, len(prices) - window):
            if prices[i] == max(prices[i - window:i + window + 1]):
                levels.append({"level": round(float(prices[i]), 2), "type": "resistance", "strength": 1})
            elif prices[i] == min(prices[i - window:i + window + 1]):
                levels.append({"level": round(float(prices[i]), 2), "type": "support", "strength": 1})

        # Merge close levels
        merged = []
        for level in sorted(levels, key=lambda x: x["level"]):
            if not merged or abs(level["level"] - merged[-1]["level"]) / merged[-1]["level"] > 0.01:
                merged.append(level)
            else:
                merged[-1]["strength"] += 1

        # Return 3 nearest to current price
        merged.sort(key=lambda x: abs(x["level"] - current_price))
        return merged[:6]

    return {
        "symbol": symbol,
        "signal": {
            "signal": signal_result.signal,
            "confidence": signal_result.confidence,
            "reason": signal_result.reason,
            "stopLoss": signal_result.stop_loss,
            "takeProfit": signal_result.take_profit,
            "patterns": signal_result.patterns,
        },
        "indicators": {
            "rsi": round(last(rsi_arr), 2),
            "macd": round(last(macd_line), 6),
            "macdSignal": round(last(signal_line), 6),
            "macdHistogram": round(last(histogram), 6),
            "ma20": round(last(ma20_arr), 2),
            "ma50": round(last(ma50_arr), 2),
            "ma200": round(last(ma200_arr), 2),
            "bbUpper": round(last(bb_upper), 2),
            "bbMiddle": round(last(bb_middle), 2),
            "bbLower": round(last(bb_lower), 2),
        },
        "supportResistance": find_support_resistance(closes),
        "explanation": signal_result.reason,
    }


@router.get("/{symbol}/patterns")
async def get_patterns(symbol: str, user: UserInDB = Depends(get_current_user)):
    """Get detected patterns for a symbol."""
    ohlcv = await get_ohlcv(symbol.upper(), "1h", 100)
    result = generate_signal(ohlcv)
    return {"symbol": symbol.upper(), "patterns": result.patterns}
