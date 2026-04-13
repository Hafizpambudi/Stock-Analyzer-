import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  Chip,
} from '@mui/material';
import { getStocks, StockAnalysis } from '../api';
import { TrendingUp, TrendingDown, Percent, Assessment } from '@mui/icons-material';

const Stocks: React.FC = () => {
  const [stocks, setStocks] = useState<StockAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStocks = async () => {
      try {
        setLoading(true);
        const data = await getStocks();
        setStocks(data.stocks);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch stock analysis');
      } finally {
        setLoading(false);
      }
    };

    fetchStocks();
  }, []);

  const formatIDR = (value: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getWinRateColor = (winRate: number) => {
    if (winRate >= 0.6) return '#4caf50';
    if (winRate >= 0.5) return '#8bc34a';
    if (winRate >= 0.4) return '#ff9800';
    return '#f44336';
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
        Stock Analysis
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Total Stocks Traded
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main' }}>
                {stocks.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Best Performing
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#4caf50' }}>
                {stocks.length > 0 ? stocks[0].ticker : 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {stocks.length > 0 ? formatIDR(stocks[0].total_pnl) : ''}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Highest Win Rate
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#4caf50' }}>
                {stocks.length > 0
                  ? `${(Math.max(...stocks.map((s) => s.win_rate)) * 100).toFixed(1)}%`
                  : 'N/A'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Average Profit Factor
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
                {stocks.length > 0
                  ? (stocks.reduce((sum, s) => sum + s.profit_factor, 0) / stocks.length).toFixed(2)
                  : 'N/A'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Stock Performance Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>Ticker</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>Company</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Trades</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Win Rate</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Total P&L</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Avg Return</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Best Trade</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Worst Trade</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Profit Factor</TableCell>
          </TableRow>
          <TableBody>
            {stocks.map((stock) => (
              <TableRow
                key={stock.ticker}
                sx={{ '&:hover': { backgroundColor: 'rgba(144, 202, 249, 0.05)' } }}
              >
                <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>{stock.ticker}</TableCell>
                <TableCell>{stock.company_name}</TableCell>
                <TableCell align="right">
                  <Chip
                    label={stock.total_trades}
                    size="small"
                    icon={<Assessment />}
                  />
                </TableCell>
                <TableCell align="right">
                  <Chip
                    label={`${(stock.win_rate * 100).toFixed(1)}%`}
                    size="small"
                    sx={{
                      backgroundColor: `${getWinRateColor(stock.win_rate)}22`,
                      color: getWinRateColor(stock.win_rate),
                      border: `1px solid ${getWinRateColor(stock.win_rate)}66`,
                    }}
                  />
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color: stock.total_pnl >= 0 ? '#4caf50' : '#f44336',
                    fontWeight: 600,
                  }}
                >
                  {formatIDR(stock.total_pnl)}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color: stock.avg_return_pct >= 0 ? '#4caf50' : '#f44336',
                    fontWeight: 600,
                  }}
                >
                  {stock.avg_return_pct >= 0 ? '+' : ''}
                  {stock.avg_return_pct.toFixed(2)}%
                </TableCell>
                <TableCell align="right" sx={{ color: '#4caf50', fontWeight: 600 }}>
                  +{stock.best_trade_pct.toFixed(2)}%
                </TableCell>
                <TableCell align="right" sx={{ color: '#f44336', fontWeight: 600 }}>
                  {stock.worst_trade_pct.toFixed(2)}%
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color: stock.profit_factor >= 1 ? '#4caf50' : '#f44336',
                    fontWeight: 600,
                  }}
                >
                  {stock.profit_factor.toFixed(2)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Stocks;
