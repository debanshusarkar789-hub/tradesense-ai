"""
TradeSense AI Signal Engine
Combines RSI, MACD, Moving Averages with rule-based pattern detection
to generate Buy/Sell/Hold signals with confidence scores.
"""
import numpy as np
import pandas as pd
from typing import Optional
from dataclasses import dataclass


@dataclass
class SignalResult:
    signal: str  # BUY | SELL | HOLD
    confidence: float  # 0-100
    reason: str
    stop_loss: Optional[float]
    take_profit: Optional[float]
    rsi: float
    macd: float
    macd_signal: float
    ma20: float
    ma50: float
    patterns: list[str]


def compute_rsi(prices: np.ndarray, period: int = 14) -> np.ndarray:
    """Calculate Relative Strength Index."""
    delta = np.diff(prices)
    gains = np.where(delta > 0, delta, 0.0)
    losses = np.where(delta < 0, -delta, 0.0)

    avg_gain = np.convolve(gains, np.ones(period) / period, mode='valid')
    avg_loss = np.convolve(losses, np.ones(period) / period, mode='valid')

    rs = np.where(avg_loss != 0, avg_gain / avg_loss, 100.0)
    rsi = 100 - (100 / (1 + rs))
    # Pad to match input length
    padding = len(prices) - len(rsi)
    return np.concatenate([np.full(padding, np.nan), rsi])


def compute_ema(prices: np.ndarray, period: int) -> np.ndarray:
    """Calculate Exponential Moving Average."""
    alpha = 2.0 / (period + 1)
    ema = np.full(len(prices), np.nan)
    start = period - 1
    if start < len(prices):
        ema[start] = np.mean(prices[:period])
        for i in range(start + 1, len(prices)):
            ema[i] = alpha * prices[i] + (1 - alpha) * ema[i - 1]
    return ema


def compute_macd(prices: np.ndarray, fast=12, slow=26, signal=9):
    """Calculate MACD and Signal line."""
    ema_fast = compute_ema(prices, fast)
    ema_slow = compute_ema(prices, slow)
    macd_line = ema_fast - ema_slow

    valid_macd = macd_line[~np.isnan(macd_line)]
    if len(valid_macd) >= signal:
        signal_line_vals = compute_ema(valid_macd, signal)
        padding = len(macd_line) - len(signal_line_vals)
        signal_line = np.concatenate([np.full(padding, np.nan), signal_line_vals])
    else:
        signal_line = np.full(len(macd_line), np.nan)

    histogram = macd_line - signal_line
    return macd_line, signal_line, histogram


def compute_sma(prices: np.ndarray, period: int) -> np.ndarray:
    """Calculate Simple Moving Average."""
    sma = np.full(len(prices), np.nan)
    for i in range(period - 1, len(prices)):
        sma[i] = np.mean(prices[i - period + 1:i + 1])
    return sma


def compute_bollinger_bands(prices: np.ndarray, period=20, std_dev=2):
    """Calculate Bollinger Bands."""
    sma = compute_sma(prices, period)
    std = np.full(len(prices), np.nan)
    for i in range(period - 1, len(prices)):
        std[i] = np.std(prices[i - period + 1:i + 1])
    upper = sma + std_dev * std
    lower = sma - std_dev * std
    return upper, sma, lower


def detect_patterns(
    ohlcv: list[dict],
    rsi_val: float,
    macd_val: float,
    macd_signal_val: float,
    ma20_val: float,
    ma50_val: float,
    current_price: float,
) -> list[str]:
    """Detect common chart patterns."""
    patterns = []

    if len(ohlcv) < 5:
        return patterns

    closes = [c["close"] for c in ohlcv]
    highs = [c["high"] for c in ohlcv]
    lows = [c["low"] for c in ohlcv]

    # RSI-based
    if rsi_val < 30:
        patterns.append("RSI Oversold")
    elif rsi_val > 70:
        patterns.append("RSI Overbought")

    # MACD cross
    if macd_val > macd_signal_val and len(ohlcv) > 1:
        patterns.append("MACD Bullish Cross")
    elif macd_val < macd_signal_val:
        patterns.append("MACD Bearish Cross")

    # MA relationship
    if not np.isnan(ma20_val) and not np.isnan(ma50_val):
        if ma20_val > ma50_val and current_price > ma20_val:
            patterns.append("Golden Cross")
        elif ma20_val < ma50_val and current_price < ma20_val:
            patterns.append("Death Cross")

    # Price vs MA
    if not np.isnan(ma20_val):
        if current_price > ma20_val * 1.02:
            patterns.append("Above 20MA")
        elif current_price < ma20_val * 0.98:
            patterns.append("Below 20MA (Support Test)")

    # Candlestick: Bullish Engulfing (last 2 candles)
    if len(ohlcv) >= 2:
        prev = ohlcv[-2]
        curr = ohlcv[-1]
        if (prev["close"] < prev["open"] and
                curr["close"] > curr["open"] and
                curr["open"] < prev["close"] and
                curr["close"] > prev["open"]):
            patterns.append("Bullish Engulfing")
        elif (prev["close"] > prev["open"] and
              curr["close"] < curr["open"] and
              curr["open"] > prev["close"] and
              curr["close"] < prev["open"]):
            patterns.append("Bearish Engulfing")

    # Double Top (simplified): two similar highs
    if len(highs) >= 20:
        recent_highs = sorted(highs[-20:], reverse=True)[:2]
        if abs(recent_highs[0] - recent_highs[1]) / recent_highs[0] < 0.015:
            patterns.append("Double Top")

    # Double Bottom
    if len(lows) >= 20:
        recent_lows = sorted(lows[-20:])[:2]
        if abs(recent_lows[0] - recent_lows[1]) / recent_lows[0] < 0.015:
            patterns.append("Double Bottom")

    # Breakout
    if len(closes) >= 20:
        lookback_high = max(closes[-21:-1])
        if closes[-1] > lookback_high * 1.01:
            patterns.append("Breakout")

    return patterns[:4]  # cap at 4 patterns


def generate_signal(ohlcv: list[dict]) -> SignalResult:
    """
    Main signal generation function.
    Takes OHLCV bars and returns a SignalResult with signal, confidence, and metadata.
    """
    if not ohlcv or len(ohlcv) < 30:
        return SignalResult(
            signal="HOLD", confidence=50.0,
            reason="Insufficient data for analysis. Need at least 30 bars.",
            stop_loss=None, take_profit=None,
            rsi=50.0, macd=0.0, macd_signal=0.0,
            ma20=0.0, ma50=0.0, patterns=[]
        )

    closes = np.array([c["close"] for c in ohlcv], dtype=float)
    highs = np.array([c["high"] for c in ohlcv], dtype=float)
    lows = np.array([c["low"] for c in ohlcv], dtype=float)
    current_price = closes[-1]

    # Compute indicators
    rsi_arr = compute_rsi(closes)
    macd_line, signal_line, histogram = compute_macd(closes)
    ma20_arr = compute_sma(closes, 20)
    ma50_arr = compute_sma(closes, 50)

    rsi_val = float(rsi_arr[-1]) if not np.isnan(rsi_arr[-1]) else 50.0
    macd_val = float(macd_line[-1]) if not np.isnan(macd_line[-1]) else 0.0
    macd_signal_val = float(signal_line[-1]) if not np.isnan(signal_line[-1]) else 0.0
    ma20_val = float(ma20_arr[-1]) if not np.isnan(ma20_arr[-1]) else current_price
    ma50_val = float(ma50_arr[-1]) if not np.isnan(ma50_arr[-1]) else current_price

    # --- Scoring system ---
    buy_score = 0.0
    sell_score = 0.0
    reasons = []

    # RSI
    if rsi_val < 30:
        buy_score += 30
        reasons.append(f"RSI oversold at {rsi_val:.1f}")
    elif rsi_val < 45:
        buy_score += 15
        reasons.append(f"RSI recovering ({rsi_val:.1f})")
    elif rsi_val > 70:
        sell_score += 30
        reasons.append(f"RSI overbought at {rsi_val:.1f}")
    elif rsi_val > 55:
        sell_score += 10

    # MACD
    macd_diff = macd_val - macd_signal_val
    if macd_diff > 0:
        buy_score += 25 if abs(macd_diff) > abs(macd_val) * 0.1 else 10
        reasons.append("MACD bullish crossover")
    elif macd_diff < 0:
        sell_score += 25 if abs(macd_diff) > abs(macd_val) * 0.1 else 10
        reasons.append("MACD bearish crossover")

    # Moving Averages
    if current_price > ma20_val > ma50_val:
        buy_score += 20
        reasons.append("Price above both MAs in uptrend")
    elif current_price < ma20_val < ma50_val:
        sell_score += 20
        reasons.append("Price below both MAs in downtrend")
    elif current_price > ma50_val and current_price < ma20_val:
        sell_score += 5
    elif current_price < ma50_val and current_price > ma20_val:
        buy_score += 5

    # Price momentum (last 3 closes)
    if len(closes) >= 4:
        momentum = (closes[-1] - closes[-4]) / closes[-4] * 100
        if momentum > 3:
            buy_score += 15
        elif momentum > 1:
            buy_score += 5
        elif momentum < -3:
            sell_score += 15
        elif momentum < -1:
            sell_score += 5

    # Determine signal
    total = buy_score + sell_score
    if buy_score > sell_score and buy_score >= 40:
        signal = "BUY"
        confidence = min(95, 55 + (buy_score / max(total, 1)) * 40)
    elif sell_score > buy_score and sell_score >= 40:
        signal = "SELL"
        confidence = min(95, 55 + (sell_score / max(total, 1)) * 40)
    else:
        signal = "HOLD"
        confidence = max(40, 65 - abs(buy_score - sell_score))

    confidence = round(confidence, 1)

    # Risk management
    atr = float(np.mean(highs[-14:] - lows[-14:]))  # Simple ATR proxy
    stop_loss = None
    take_profit = None
    if signal == "BUY":
        stop_loss = round(current_price - 2 * atr, 2)
        take_profit = round(current_price + 3 * atr, 2)
    elif signal == "SELL":
        stop_loss = round(current_price + 2 * atr, 2)
        take_profit = round(current_price - 3 * atr, 2)

    # Patterns
    patterns = detect_patterns(
        ohlcv, rsi_val, macd_val, macd_signal_val, ma20_val, ma50_val, current_price
    )

    reason_text = ". ".join(reasons) if reasons else "Indicators in neutral territory — await clearer signal."

    return SignalResult(
        signal=signal,
        confidence=confidence,
        reason=reason_text,
        stop_loss=stop_loss,
        take_profit=take_profit,
        rsi=round(rsi_val, 2),
        macd=round(macd_val, 6),
        macd_signal=round(macd_signal_val, 6),
        ma20=round(ma20_val, 2),
        ma50=round(ma50_val, 2),
        patterns=patterns,
    )
