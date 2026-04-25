from fastapi import APIRouter, Depends, HTTPException
from ..api.auth import get_current_user
from ..models.user import UserInDB
from ..services.market_service import get_ohlcv
from ..ml.signal_engine import generate_signal
import uuid
from datetime import datetime

router = APIRouter(prefix="/signals", tags=["signals"])

# Simple in-memory signal history cache
_signal_cache: dict[str, list] = {}


@router.get("/{symbol}")
async def get_signal(symbol: str, user: UserInDB = Depends(get_current_user)):
    """Get AI signal for a given symbol."""
    symbol_clean = symbol.upper()

    ohlcv = await get_ohlcv(symbol_clean, "1h", 100)
    result = generate_signal(ohlcv)

    current_price = ohlcv[-1]["close"] if ohlcv else 0

    signal_data = {
        "id": str(uuid.uuid4()),
        "symbol": symbol_clean,
        "signal": result.signal,
        "confidence": result.confidence,
        "price": current_price,
        "timestamp": datetime.utcnow().isoformat(),
        "reason": result.reason,
        "stopLoss": result.stop_loss,
        "takeProfit": result.take_profit,
        "rsi": result.rsi,
        "macd": result.macd,
        "macdSignal": result.macd_signal,
        "ma20": result.ma20,
        "ma50": result.ma50,
        "patterns": result.patterns,
    }

    # Cache history (free users get last 5, pro get last 50)
    limit = 50 if user.plan == "pro" else 5
    if symbol_clean not in _signal_cache:
        _signal_cache[symbol_clean] = []
    _signal_cache[symbol_clean].insert(0, signal_data)
    _signal_cache[symbol_clean] = _signal_cache[symbol_clean][:100]

    return signal_data


@router.get("/{symbol}/history")
async def signal_history(symbol: str, limit: int = 10, user: UserInDB = Depends(get_current_user)):
    """Get signal history for a symbol."""
    symbol_clean = symbol.upper()
    max_limit = 50 if user.plan == "pro" else 5
    actual_limit = min(limit, max_limit)

    history = _signal_cache.get(symbol_clean, [])
    return {"symbol": symbol_clean, "history": history[:actual_limit]}
