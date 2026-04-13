import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
} from '@mui/material';
import { getTrades, getTickers, Trade } from '../api';

const Trades: React.FC = () => {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tickers, setTickers] = useState<string[]>([]);
  const [filterTicker, setFilterTicker] = useState('');
  const [filterOutcome, setFilterOutcome] = useState('');

  useEffect(() => {
    const fetchTickers = async () => {
      try {
        const data = await getTickers();
        setTickers(data.tickers);
      } catch (err) {
        console.error('Failed to fetch tickers:', err);
      }
    };
    fetchTickers();
  }, []);

  useEffect(() => {
    const fetchTrades = async () => {
      try {
        setLoading(true);
        const params: any = {
          limit: rowsPerPage,
          offset: page * rowsPerPage,
        };
        if (filterTicker) params.ticker = filterTicker;
        if (filterOutcome) params.outcome = filterOutcome;

        const data = await getTrades(params);
        setTrades(data.trades);
        setTotal(data.total);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch trades');
      } finally {
        setLoading(false);
      }
    };

    fetchTrades();
  }, [page, rowsPerPage, filterTicker, filterOutcome]);

  const formatIDR = (value: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateStr: string): string => {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getOutcomeColor = (outcome: string) => {
    switch (outcome) {
      case 'win':
        return '#4caf50';
      case 'loss':
        return '#f44336';
      case 'breakeven':
        return '#ff9800';
      default:
        return '#90caf9';
    }
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
        Trade Explorer
      </Typography>

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <FormControl sx={{ minWidth: 200 }} size="small">
          <InputLabel>Stock Ticker</InputLabel>
          <Select
            value={filterTicker}
            label="Stock Ticker"
            onChange={(e) => {
              setFilterTicker(e.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="">All</MenuItem>
            {tickers.map((ticker) => (
              <MenuItem key={ticker} value={ticker}>
                {ticker}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Outcome</InputLabel>
          <Select
            value={filterOutcome}
            label="Outcome"
            onChange={(e) => {
              setFilterOutcome(e.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="win">Win</MenuItem>
            <MenuItem value="loss">Loss</MenuItem>
            <MenuItem value="breakeven">Breakeven</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>Ticker</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>Company</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Qty</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Buy Price</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Sell Price</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Return %</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">P&L (IDR)</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="center">Outcome</TableCell>
              </TableRow>
              <TableBody>
                {trades.map((trade, index) => (
                  <TableRow
                    key={index}
                    sx={{ '&:hover': { backgroundColor: 'rgba(144, 202, 249, 0.05)' } }}
                  >
                    <TableCell>{formatDate(trade.trade_date)}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{trade.ticker}</TableCell>
                    <TableCell>{trade.company_name}</TableCell>
                    <TableCell align="right">{trade.quantity.toLocaleString('id-ID')}</TableCell>
                    <TableCell align="right">{formatIDR(trade.buy_price)}</TableCell>
                    <TableCell align="right">{formatIDR(trade.sell_price)}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color: trade.return_pct >= 0 ? '#4caf50' : '#f44336',
                        fontWeight: 600,
                      }}
                    >
                      {trade.return_pct >= 0 ? '+' : ''}
                      {trade.return_pct.toFixed(2)}%
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color: trade.pnl_gross >= 0 ? '#4caf50' : '#f44336',
                        fontWeight: 600,
                      }}
                    >
                      {formatIDR(trade.pnl_gross)}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={trade.outcome.charAt(0).toUpperCase() + trade.outcome.slice(1)}
                        size="small"
                        sx={{
                          backgroundColor: `${getOutcomeColor(trade.outcome)}22`,
                          color: getOutcomeColor(trade.outcome),
                          border: `1px solid ${getOutcomeColor(trade.outcome)}66`,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[10, 25, 50, 100]}
            component="div"
            count={total}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </>
      )}
    </Box>
  );
};

export default Trades;
