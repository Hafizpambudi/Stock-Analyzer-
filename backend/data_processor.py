"""
Data processor for IDX trading journals.

Reads all legacy .xls trading journal files from the Past Data directory,
consolidates them into a single DataFrame, cleans the data, and calculates
derived metrics for quantitative analysis.
"""

import logging
import os
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

logger = logging.getLogger(__name__)

# Expected columns from the raw Excel export
EXPECTED_COLUMNS = [
    "No",
    "Date",
    "Share #",
    "Company Name",
    "Qty",
    "Buy Price (Average)",
    "Sell Price (Average)",
    "Profit/Loss (Gross)",
    "%",
]

# Standardised (snake_case) column names used in the enriched DataFrame
COLUMN_RENAME_MAP = {
    "No": "row_index",
    "Date": "trade_date",
    "Share #": "ticker",
    "Company Name": "company_name",
    "Qty": "quantity",
    "Buy Price (Average)": "buy_price",
    "Sell Price (Average)": "sell_price",
    "Profit/Loss (Gross)": "pnl_gross",
    "%": "return_pct",
}

# Default data directory — one level above backend/
DEFAULT_DATA_DIR = Path(__file__).resolve().parent.parent / "Past Data"


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def load_and_process(
    data_dir: Optional[str | Path] = None,
    *,
    file_pattern: str = "*.xls",
) -> pd.DataFrame:
    """Load all trading journals and return a cleaned, enriched DataFrame.

    Parameters
    ----------
    data_dir : str or Path, optional
        Directory containing the .xls journal files. Defaults to the
        ``Past Data`` folder next to this project's root.
    file_pattern : str
        Glob pattern used to discover journal files (default: ``*.xls``).

    Returns
    -------
    pd.DataFrame
        Consolidated DataFrame with cleaned types and derived metrics.

    Raises
    ------
    FileNotFoundError
        If *data_dir* does not exist or contains no matching files.
    ValueError
        If a file's columns do not match the expected schema.
    """
    data_dir = Path(data_dir) if data_dir else DEFAULT_DATA_DIR
    data_dir = data_dir.resolve()

    if not data_dir.is_dir():
        raise FileNotFoundError(f"Data directory not found: {data_dir}")

    files = sorted(data_dir.glob(file_pattern))
    if not files:
        raise FileNotFoundError(
            f"No files matching '{file_pattern}' found in {data_dir}"
        )

    logger.info("Discovered %d journal file(s) in %s", len(files), data_dir)

    # 1. Read & concatenate ------------------------------------------------
    raw_frames = []
    for file_path in files:
        df = _read_single_file(file_path)
        if df is not None:
            raw_frames.append(df)

    if not raw_frames:
        raise ValueError("No valid data could be read from any file.")

    combined = pd.concat(raw_frames, ignore_index=True)
    logger.info("Combined raw shape: %s", combined.shape)

    # 2. Clean & standardise ------------------------------------------------
    cleaned = _clean(combined)

    # 3. Enrich with derived metrics ----------------------------------------
    enriched = _enrich(cleaned)

    logger.info("Final enriched shape: %s", enriched.shape)
    return enriched


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _read_single_file(file_path: Path) -> Optional[pd.DataFrame]:
    """Read a single .xls journal file and return a DataFrame.

    Returns ``None`` if the file is empty or unreadable (logged as warning).
    """
    try:
        df = pd.read_excel(
            file_path,
            engine="xlrd",
            dtype_backend="numpy_nullable",
        )
    except Exception:
        logger.exception("Failed to read %s", file_path.name)
        return None

    if df.empty:
        logger.warning("File %s is empty — skipping.", file_path.name)
        return None

    # Validate columns
    missing_cols = set(EXPECTED_COLUMNS) - set(df.columns)
    if missing_cols:
        logger.error(
            "File %s is missing expected columns: %s",
            file_path.name,
            missing_cols,
        )
        raise ValueError(
            f"Column mismatch in {file_path.name}: missing {missing_cols}"
        )

    logger.debug("Read %d row(s) from %s", len(df), file_path.name)
    return df


def _clean(df: pd.DataFrame) -> pd.DataFrame:
    """Clean and standardise the raw combined DataFrame."""

    # --- Rename columns to snake_case -------------------------------------
    df = df.rename(columns=COLUMN_RENAME_MAP)

    # --- Drop fully-empty rows that sometimes appear as trailing artifacts --
    df = df.dropna(how="all").reset_index(drop=True)

    # --- trade_date --------------------------------------------------------
    df["trade_date"] = pd.to_datetime(df["trade_date"], errors="coerce")

    # --- ticker & company_name ---------------------------------------------
    df["ticker"] = df["ticker"].astype(str).str.strip().str.upper()
    df["company_name"] = df["company_name"].astype(str).str.strip()

    # --- Numeric columns ---------------------------------------------------
    numeric_cols = [
        "quantity",
        "buy_price",
        "sell_price",
        "pnl_gross",
        "return_pct",
        "row_index",
    ]
    for col in numeric_cols:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    # --- Handle missing values ---------------------------------------------
    # quantity = 0 when missing (no trade without shares)
    df["quantity"] = df["quantity"].fillna(0).astype("Int64")

    # buy_price and sell_price: leave as nullable Float64 (NaN is meaningful)
    df["buy_price"] = df["buy_price"].astype("Float64")
    df["sell_price"] = df["sell_price"].astype("Float64")

    # pnl_gross: NaN → 0 (no profit/loss recorded implies breakeven)
    df["pnl_gross"] = df["pnl_gross"].fillna(0).astype("Float64")

    # return_pct: recalculate below if both prices exist; otherwise keep NaN
    df["return_pct"] = df["return_pct"].astype("Float64")

    return df


def _enrich(df: pd.DataFrame) -> pd.DataFrame:
    """Add derived metrics to the cleaned DataFrame."""

    # --- Trade value (IDR) -------------------------------------------------
    df["trade_value_idr"] = (df["quantity"] * df["buy_price"]).astype("Float64")

    # --- Verified return percentage ----------------------------------------
    # Recalculate from prices when both are available for cross-checking.
    price_based_return = np.where(
        df["sell_price"].notna() & df["buy_price"].notna() & (df["buy_price"] != 0),
        ((df["sell_price"] - df["buy_price"]) / df["buy_price"]) * 100,
        np.nan,
    )
    df["return_pct_verified"] = pd.array(price_based_return, dtype="Float64")

    # If the original return_pct is NaN but we can compute it, use the
    # verified value; otherwise keep original.
    df["return_pct"] = df["return_pct"].fillna(df["return_pct_verified"])

    # --- PnL verification --------------------------------------------------
    # Expected PnL = Qty × (Sell − Buy); compare to recorded pnl_gross.
    expected_pnl = np.where(
        df["sell_price"].notna() & df["buy_price"].notna() & (df["quantity"] > 0),
        df["quantity"] * (df["sell_price"] - df["buy_price"]),
        np.nan,
    )
    df["pnl_expected"] = pd.array(expected_pnl, dtype="Float64")

    # --- Cumulative return --------------------------------------------------
    # Convert return_pct to a multiplier: 1 + r/100, then cumulative product.
    multiplier = 1 + df["return_pct"].fillna(0) / 100
    df["cumulative_return_factor"] = multiplier.cumprod()
    df["cumulative_return_pct"] = (df["cumulative_return_factor"] - 1) * 100

    # --- Trade outcome label -----------------------------------------------
    df["outcome"] = pd.Series(dtype="string")
    df.loc[df["return_pct"] > 0, "outcome"] = "win"
    df.loc[df["return_pct"] < 0, "outcome"] = "loss"
    df.loc[df["return_pct"] == 0, "outcome"] = "breakeven"
    df["outcome"] = df["outcome"].astype("string")

    # --- Sort by date for time-series correctness --------------------------
    df = df.sort_values("trade_date").reset_index(drop=True)

    return df


# ---------------------------------------------------------------------------
# Quick smoke-test when run as a script
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

    result = load_and_process()
    print(f"\nRows: {len(result)}, Columns: {len(result.columns)}")
    print(f"\nColumns: {list(result.columns)}")
    print(f"\nFirst 5 rows:\n{result.head()}")
    print(f"\nWin rate: {(result['outcome'] == 'win').mean():.2%}")
    print(f"Cumulative return: {result['cumulative_return_pct'].iloc[-1]:.2f}%")
