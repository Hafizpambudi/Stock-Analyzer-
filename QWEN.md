# Quant Analyzer

## Project Overview

**Quant Analyzer** is a quantitative trading analysis project focused on analyzing stock trading performance on the **Indonesian Stock Exchange (IDX)**. The project contains historical trading data organized as Excel spreadsheets, intended for quantitative analysis such as:

- Win rate and average return calculations
- Performance by stock/sector
- Drawdown analysis
- Trading strategy evaluation
- Risk metrics computation

## Directory Structure

```
Quant Analyzer/
├── QWEN.md                    # This file
└── Past Data/                 # Historical trading journals
    ├── Selfie List_2026_04_12_001.xls
    ├── Selfie List_2026_04_12_002.xls
    ├── ...
    └── Selfie List_2026_04_12_015.xls
```

## Data Description

### File Naming Convention

- **Format:** `Selfie List_YYYY_MM_DDD_NNN.xls`
- **Export date:** `2026_04_12` (April 12, 2026 — when files were saved/exported)
- **Sequence number:** `001` through `015` (15 separate trading journals)

### Data Schema

Each Excel file contains a trading journal with the following columns:

| Column | Type | Description |
|---|---|---|
| `No` | float | Row index (often empty) |
| `Date` | datetime | Trade execution date |
| `Share #` | string | Stock ticker symbol (e.g., DATA, WIFI, KJEN, WIRG) |
| `Company Name` | string | Full company name (IDX-listed, suffixed with "Tbk.") |
| `Qty` | float | Number of shares traded |
| `Buy Price (Average)` | float | Average entry price per share |
| `Sell Price (Average)` | float | Average exit price per share |
| `Profit/Loss (Gross)` | float | Realized P/L in Indonesian Rupiah (IDR) |
| `%` | float | Percentage return on the trade |

### Key Characteristics

- **Market:** Indonesian Stock Exchange (IDX) — companies use "Tbk." suffix
- **Trading style:** Short-term/swing trading with completed (closed) positions
- **Data range:** Trade dates span from January 2025 onward
- **File count:** 15 spreadsheets, each containing ~27–29 trade records
- **Performance range:** Returns observed from approximately -11.59% to +17.39%

## Usage

This data is intended for quantitative performance analysis of trading activity. Typical analyses include:

1. **Aggregate performance metrics** — total P/L, win rate, average gain/loss, profit factor
2. **Stock-level analysis** — best/worst performing tickers, concentration risk
3. **Time-based analysis** — daily/weekly/monthly performance trends
4. **Risk metrics** — maximum drawdown, Sharpe ratio, expectancy per trade
5. **Strategy refinement** — identifying patterns in profitable vs. losing trades

## Notes

- No source code currently exists in this project — the directory contains only historical trading data
- The project name "Quant Analyzer" suggests future development of analytical tooling (Python scripts, dashboards, etc.) for processing these spreadsheets
- Data is in `.xls` format (legacy Excel), which may require `xlrd` or `openpyxl` for programmatic access
