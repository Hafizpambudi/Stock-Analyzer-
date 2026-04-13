# Quant Analyzer - Quick Start Guide

## 🚀 Application Status

✅ **Backend**: Running on http://localhost:8000
✅ **Data Loaded**: 570 trades from 15 Excel files
✅ **API Endpoints**: All operational

## 📊 Initial Analysis Results

Your trading data has been successfully processed:

- **Total Trades**: 570
- **Win Rate**: 39.47%
- **Total P&L**: IDR 58,864,445
- **Cumulative Return**: 230.40%
- **Sharpe Ratio**: 1.00
- **Profit Factor**: 1.63
- **Best Trade**: +35.51%
- **Worst Trade**: -15.27%

## 🎯 How to Run the Application

### Option 1: Using Command Line (Recommended)

#### Step 1: Start Backend (Terminal 1)
```bash
cd "D:\Portfolio Project\Quant Analyzer\backend"
uvicorn main:app --reload
```

Backend will be at: http://localhost:8000
API Docs: http://localhost:8000/docs

#### Step 2: Start Frontend (Terminal 2)
```bash
cd "D:\Portfolio Project\Quant Analyzer\frontend"
npm start
```

Frontend will open at: http://localhost:3000

### Option 2: Using PowerShell (Run both in separate windows)

**Window 1:**
```powershell
cd "D:\Portfolio Project\Quant Analyzer\backend"
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Window 2:**
```powershell
cd "D:\Portfolio Project\Quant Analyzer\frontend"
npm start
```

## 🌐 Features Available

### 1. Dashboard (Main Page)
**URL**: http://localhost:3000/dashboard

**What you'll see:**
- Key metrics cards (Total Trades, Win Rate, P&L, Returns)
- Secondary metrics (Profit Factor, Sharpe, Drawdown, Expectancy)
- Interactive equity curve chart
- Return distribution histogram
- Drawdown analysis chart

**How to use:**
- Hover over charts for detailed tooltips
- Charts are fully interactive
- Metric cards show color-coded performance

### 2. Trade Explorer
**URL**: http://localhost:3000/trades

**What you'll see:**
- Complete trade history in a sortable table
- Filter controls (Stock Ticker, Outcome)
- Pagination (10, 25, 50, 100 rows per page)

**How to use:**
- Click column headers to sort
- Use dropdown filters to narrow results
- Navigate pages with pagination controls
- Color-coded P&L and Return columns

### 3. Stock Analysis
**URL**: http://localhost:3000/stocks

**What you'll see:**
- Summary cards (Total Stocks, Best Performer, etc.)
- Detailed per-stock performance table
- Win rate indicators
- Profit factor comparisons

**How to use:**
- Identify best/worst performing stocks
- Analyze concentration risk
- Compare win rates across stocks
- Sort by any metric

### 4. Time Analysis
**URL**: http://localhost:3000/time-analysis

**What you'll see:**
- Toggle buttons (Daily/Weekly/Monthly)
- P&L bar chart by period
- Detailed performance table
- Cumulative return tracking

**How to use:**
- Switch between time frequencies
- Identify profitable periods
- Track performance trends
- Analyze seasonality

## 📈 API Endpoints

All endpoints are documented at http://localhost:8000/docs

**Key endpoints:**
- `GET /api/metrics` - Overall performance metrics
- `GET /api/trades` - Trade history (supports filtering)
- `GET /api/stocks` - Performance by stock
- `GET /api/time-analysis?freq=M` - Time analysis (D/W/M)
- `GET /api/equity-curve` - Equity curve data
- `GET /api/drawdown` - Drawdown series
- `GET /api/return-distribution` - Histogram data
- `GET /api/available-tickers` - List of tickers

## 🎨 UI Theme

The application uses a **dark theme** optimized for financial data visualization:
- Deep blue background (#0a1929)
- Light blue accents (#90caf9)
- Green for profit (#4caf50)
- Red for loss (#f44336)
- Orange for warnings (#ff9800)

## 🔧 Troubleshooting

### Backend won't start
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend won't start
```bash
cd frontend
npm install
npm start
```

### Port already in use
Backend (8000):
```bash
# Kill process on port 8000
netstat -ano | findstr :8000
taskkill /F /PID <PID>
```

Frontend (3000):
```bash
# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /F /PID <PID>
```

### Port 3000 not opening
The frontend takes 1-3 minutes to compile on first run. Wait for the message:
```
Compiled successfully!
You can now view quant-analyzer-frontend in the browser.
```

## 📁 Project Structure

```
Quant Analyzer/
├── backend/
│   ├── main.py                 # FastAPI server
│   ├── data_processor.py       # Excel file parser
│   ├── quant_analysis.py       # Analytics engine
│   └── requirements.txt        # Python deps
├── frontend/
│   ├── src/
│   │   ├── api.ts              # API client
│   │   ├── App.tsx             # Main app
│   │   ├── components/         # Charts, Navbar
│   │   └── pages/              # Dashboard, Trades, Stocks, Time
│   └── package.json            # Node deps
├── Past Data/                  # Your Excel files
└── README.md                   # Full documentation
```

## 🎯 Next Steps

1. **Explore the Dashboard** - Check your key metrics
2. **Filter Trades** - Use the Trade Explorer to analyze specific stocks
3. **Review Stock Performance** - Identify your best strategies
4. **Analyze Time Patterns** - Find your most profitable periods
5. **Export Data** - Use the API to pull data for further analysis

## 💡 Tips

- The **Kelly Criterion** (0.16 or 16%) suggests optimal position sizing
- **Sharpe Ratio of 1.0** indicates good risk-adjusted returns
- **Profit Factor of 1.63** means you make $1.63 for every $1 lost
- Your **cumulative return of 230%** shows excellent overall performance
- **39% win rate** is acceptable given your profit factor > 1.5

## 📞 Support

- API Documentation: http://localhost:8000/docs
- Check backend logs in Terminal 1
- Check frontend logs in Terminal 2
- All data processes automatically on startup
