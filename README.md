# Quant Analyzer

A comprehensive quantitative trading analysis platform for the Indonesian Stock Exchange (IDX) with an interactive web dashboard.

## Features

### 📊 Performance Metrics
- Win rate, profit factor, expectancy
- Sharpe ratio, Sortino ratio
- Maximum drawdown analysis
- Value at Risk (VaR)
- Kelly Criterion for position sizing

### 📈 Interactive Dashboard
- Real-time equity curve visualization
- Drawdown charts
- Return distribution histograms
- Time-based performance analysis

### 🔍 Trade Explorer
- Filterable trade history
- Sort by any column
- Pagination support
- Outcome visualization (Win/Loss/Breakeven)

### 🏢 Stock Analysis
- Per-ticker performance breakdown
- Concentration risk detection
- Best/worst performing stocks

### ⏰ Time Analysis
- Daily/Weekly/Monthly performance trends
- P&L visualization by period
- Cumulative return tracking

## Architecture

### Backend
- **Framework:** FastAPI (Python)
- **Data Processing:** Pandas, NumPy
- **Analysis:** Custom quantitative functions
- **API:** RESTful endpoints

### Frontend
- **Framework:** React 18 + TypeScript
- **UI Library:** Material-UI (MUI)
- **Charts:** Chart.js with react-chartjs-2
- **Routing:** React Router v6

## Installation

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

### Frontend Setup

```bash
cd frontend
npm install
```

## Running the Application

### Start Backend Server

```bash
cd backend
uvicorn main:app --reload
```

The API will be available at: `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

### Start Frontend Development Server

```bash
cd frontend
npm start
```

The web app will open at: `http://localhost:3000`

## API Endpoints

- `GET /api/metrics` - Overall performance metrics
- `GET /api/trades` - Trade history with filtering
- `GET /api/stocks` - Performance by stock ticker
- `GET /api/time-analysis?freq=M` - Time-based analysis (D/W/M)
- `GET /api/equity-curve` - Equity curve data
- `GET /api/drawdown` - Drawdown series
- `GET /api/return-distribution` - Return histogram data
- `GET /api/available-tickers` - List of all stock tickers

## Usage

### Dashboard
The main dashboard shows:
- Key performance metrics (win rate, total P&L, cumulative return)
- Secondary metrics (profit factor, Sharpe ratio, max drawdown, expectancy)
- Interactive equity curve chart
- Return distribution histogram
- Drawdown analysis chart

### Trade Explorer
- View all trades in a sortable table
- Filter by stock ticker or outcome (win/loss/breakeven)
- Navigate through pages
- See detailed information for each trade

### Stock Analysis
- View performance breakdown by individual stocks
- Identify best/worst performing tickers
- Analyze concentration risk
- Compare profit factors across stocks

### Time Analysis
- Toggle between Daily/Weekly/Monthly views
- See P&L distribution over time
- Track cumulative returns
- Identify performance trends

## Data

The application processes historical trading data from Excel (.xls) files located in the `Past Data/` directory. Each file contains completed trades with:

- Trade date
- Stock ticker and company name
- Quantity traded
- Buy/sell prices
- Realized P&L (IDR)
- Return percentage

## Project Structure

```
Quant Analyzer/
├── backend/
│   ├── main.py                  # FastAPI application
│   ├── data_processor.py        # Data loading and cleaning
│   ├── quant_analysis.py        # Quantitative analysis functions
│   └── requirements.txt         # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── api.ts               # API client
│   │   ├── App.tsx              # Main app component
│   │   ├── components/          # Reusable UI components
│   │   └── pages/               # Page components
│   └── package.json             # Node dependencies
└── Past Data/                   # Historical trading journals
```

## Key Metrics Explained

### Win Rate
Percentage of profitable trades. A win rate > 50% indicates more winners than losers.

### Profit Factor
Ratio of gross profit to gross loss. Values > 1.0 indicate profitable strategies.

### Sharpe Ratio
Risk-adjusted return measure. Values > 1.0 are good, > 2.0 are excellent.

### Maximum Drawdown
Largest peak-to-trough decline. Shows worst-case scenario for the strategy.

### Kelly Criterion
Optimal position sizing percentage. Suggests what % of capital to risk per trade.

### Expectancy
Average profit/loss per trade. Positive values indicate profitable strategies.

## Future Enhancements

- [ ] Portfolio optimization
- [ ] Sector/industry analysis
- [ ] Monte Carlo simulation
- [ ] Strategy backtesting framework
- [ ] Export reports to PDF/Excel
- [ ] Real-time data integration
- [ ] Machine learning predictions

## License

This project is for educational and personal trading analysis purposes.
