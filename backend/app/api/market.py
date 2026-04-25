from fastapi import APIRouter, Depends
from ..api.auth import get_current_user
from ..models.user import UserInDB
from ..services.market_service import get_market_overview, get_ohlcv

router = APIRouter(prefix="/market", tags=["market"])


@router.get("/overview")
async def market_overview(user: UserInDB = Depends(get_current_user)):
    """Get market overview with prices and % changes."""
    data = await get_market_overview()
    return {"assets": data}


@router.get("/{symbol}")
async def get_asset(symbol: str, user: UserInDB = Depends(get_current_user)):
    """Get single asset info."""
    ohlcv = await get_ohlcv(symbol.upper(), "1h", 2)
    if not ohlcv:
        return {"symbol": symbol, "price": 0, "change24h": 0}

    current = ohlcv[-1]["close"]
    prev = ohlcv[0]["open"] if len(ohlcv) > 1 else current
    change = ((current - prev) / prev) * 100 if prev else 0

    return {
        "symbol": symbol.upper(),
        "price": current,
        "change24h": round(change, 2),
        "volume": ohlcv[-1]["volume"],
    }


@router.get("/{symbol}/ohlcv")
async def get_ohlcv_data(
    symbol: str,
    interval: str = "1h",
    limit: int = 100,
    user: UserInDB = Depends(get_current_user)
):
    """Get OHLCV data for charting."""
    ohlcv = await get_ohlcv(symbol.upper(), interval, min(limit, 500))
    return {"symbol": symbol.upper(), "interval": interval, "data": ohlcv}
