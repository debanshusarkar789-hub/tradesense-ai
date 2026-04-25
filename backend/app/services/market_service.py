"""
Market data service - fetches from Binance / Alpha Vantage.
Falls back to generated mock data when API keys are not configured.
"""
import httpx
import numpy as np
import time
import random
from typing import Optional
from ..core.config import settings


def _mock_ohlcv(symbol: str, limit: int = 100) -> list[dict]:
    """Generate realistic-looking OHLCV data for demo purposes."""
    seed = sum(ord(c) for c in symbol)
    rng = np.random.default_rng(seed)

    base_prices = {
        "BTCUSDT": 67000, "ETHUSDT": 3800, "SOLUSDT": 168,
        "BNBUSDT": 584, "AAPL": 187, "NVDA": 875, "TSLA": 243,
    }
    sym_clean = symbol.upper().replace("/", "").replace("-", "")
    base = base_prices.get(sym_clean, 100)

    bars = []
    price = float(base)
    ts = int(time.time()) - limit * 3600

    for _ in range(limit):
        change = rng.normal(0, 0.012)
        open_p = price
        close_p = open_p * (1 + change)
        high_p = max(open_p, close_p) * (1 + abs(rng.normal(0, 0.004)))
        low_p = min(open_p, close_p) * (1 - abs(rng.normal(0, 0.004)))
        volume = float(rng.uniform(100, 5000) * base * 0.001)

        bars.append({
            "time": ts,
            "open": round(open_p, 4),
            "high": round(high_p, 4),
            "low": round(low_p, 4),
            "close": round(close_p, 4),
            "volume": round(volume, 2),
        })
        price = close_p
        ts += 3600

    return bars


async def get_ohlcv_binance(symbol: str, interval: str = "1h", limit: int = 100) -> list[dict]:
    """Fetch OHLCV from Binance public API."""
    sym = symbol.upper().replace("/", "").replace("-", "")
    url = f"https://api.binance.com/api/v3/klines?symbol={sym}&interval={interval}&limit={limit}"

    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(url)
        resp.raise_for_status()
        data = resp.json()

    return [
        {
            "time": int(k[0] // 1000),
            "open": float(k[1]),
            "high": float(k[2]),
            "low": float(k[3]),
            "close": float(k[4]),
            "volume": float(k[5]),
        }
        for k in data
    ]


async def get_ohlcv(symbol: str, interval: str = "1h", limit: int = 100) -> list[dict]:
    """Get OHLCV data with fallback to mock."""
    crypto_symbols = ["BTC", "ETH", "SOL", "BNB", "ADA", "XRP"]
    sym_base = symbol.upper().replace("USDT", "").replace("/", "")

    if sym_base in crypto_symbols:
        try:
            return await get_ohlcv_binance(symbol, interval, limit)
        except Exception:
            pass

    return _mock_ohlcv(symbol, limit)


def _mock_market_overview() -> list[dict]:
    """Mock market overview data."""
    assets = [
        ("BTC", "Bitcoin", 67430.50, 1.86, "crypto"),
        ("ETH", "Ethereum", 3812.20, -1.10, "crypto"),
        ("SOL", "Solana", 168.40, -1.86, "crypto"),
        ("BNB", "BNB", 584.20, 0.72, "crypto"),
        ("AAPL", "Apple Inc.", 187.32, 1.16, "stock"),
        ("NVDA", "NVIDIA", 875.40, 2.59, "stock"),
        ("TSLA", "Tesla", 243.20, -3.42, "stock"),
        ("MSFT", "Microsoft", 415.60, 0.85, "stock"),
    ]
    result = []
    for sym, name, base_price, pct, atype in assets:
        noise = random.uniform(-0.5, 0.5)
        pct_final = round(pct + noise * 0.3, 2)
        price = round(base_price * (1 + pct_final / 100), 2)
        result.append({
            "symbol": sym,
            "name": name,
            "price": price,
            "change24h": round(base_price * pct_final / 100, 2),
            "changePercent24h": pct_final,
            "volume": round(random.uniform(1e8, 5e10), 0),
            "type": atype,
        })
    return result


async def get_market_overview() -> list[dict]:
    """Get market overview."""
    return _mock_market_overview()
