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
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import { getTimeAnalysis, TimePeriod } from '../api';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const TimeAnalysis: React.FC = () => {
  const [periods, setPeriods] = useState<TimePeriod[]>([]);
  const [frequency, setFrequency] = useState('M');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getTimeAnalysis(frequency);
        setPeriods(data.periods);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch time analysis');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [frequency]);

  const handleFrequencyChange = (
    event: React.MouseEvent<HTMLElement>,
    newFrequency: string
  ) => {
    if (newFrequency !== null) {
      setFrequency(newFrequency);
    }
  };

  const formatIDR = (value: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPeriod = (period: string): string => {
    const [year, month] = period.split('-');
    if (frequency === 'M') {
      const date = new Date(parseInt(year), parseInt(month) - 1);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    }
    return period;
  };

  const chartData = {
    labels: periods.map((p) => formatPeriod(p.period)),
    datasets: [
      {
        label: 'P&L (IDR)',
        data: periods.map((p) => p.total_pnl),
        backgroundColor: periods.map((p) =>
          p.total_pnl >= 0 ? 'rgba(76, 175, 80, 0.7)' : 'rgba(244, 67, 54, 0.7)'
        ),
        borderColor: periods.map((p) =>
          p.total_pnl >= 0 ? 'rgba(76, 175, 80, 1)' : 'rgba(244, 67, 54, 1)'
        ),
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return formatIDR(context.parsed.y);
          },
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#90caf9',
          maxRotation: 45,
          minRotation: 45,
        },
        grid: {
          color: 'rgba(144, 202, 249, 0.1)',
        },
      },
      y: {
        ticks: {
          color: '#90caf9',
          callback: (value: any) => formatIDR(value),
        },
        grid: {
          color: 'rgba(144, 202, 249, 0.1)',
        },
      },
    },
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
        Time Analysis
      </Typography>

      {/* Frequency Toggle */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
        <ToggleButtonGroup
          value={frequency}
          exclusive
          onChange={handleFrequencyChange}
          aria-label="time frequency"
          sx={{ backgroundColor: 'background.paper' }}
        >
          <ToggleButton value="D" sx={{ color: 'text.primary', '&.Mui-selected': { backgroundColor: 'primary.main', color: 'background.default' } }}>
            Daily
          </ToggleButton>
          <ToggleButton value="W" sx={{ color: 'text.primary', '&.Mui-selected': { backgroundColor: 'primary.main', color: 'background.default' } }}>
            Weekly
          </ToggleButton>
          <ToggleButton value="M" sx={{ color: 'text.primary', '&.Mui-selected': { backgroundColor: 'primary.main', color: 'background.default' } }}>
            Monthly
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* P&L Chart */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            {frequency === 'D' ? 'Daily' : frequency === 'W' ? 'Weekly' : 'Monthly'} P&L
          </Typography>
          <Box sx={{ height: '400px' }}>
            <Bar data={chartData} options={chartOptions} />
          </Box>
        </CardContent>
      </Card>

      {/* Performance Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>Period</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Trades</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Winning Trades</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Win Rate</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Total P&L</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Avg Return</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }} align="right">Cumulative Return</TableCell>
          </TableRow>
          <TableBody>
            {periods.map((period) => (
              <TableRow
                key={period.period}
                sx={{ '&:hover': { backgroundColor: 'rgba(144, 202, 249, 0.05)' } }}
              >
                <TableCell sx={{ fontWeight: 600 }}>{formatPeriod(period.period)}</TableCell>
                <TableCell align="right">{period.total_trades}</TableCell>
                <TableCell align="right">{period.winning_trades}</TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color: period.win_rate >= 0.5 ? '#4caf50' : '#f44336',
                    fontWeight: 600,
                  }}
                >
                  {(period.win_rate * 100).toFixed(1)}%
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color: period.total_pnl >= 0 ? '#4caf50' : '#f44336',
                    fontWeight: 600,
                  }}
                >
                  {formatIDR(period.total_pnl)}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color: period.avg_return_pct >= 0 ? '#4caf50' : '#f44336',
                    fontWeight: 600,
                  }}
                >
                  {period.avg_return_pct >= 0 ? '+' : ''}
                  {period.avg_return_pct.toFixed(2)}%
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    color: period.cumulative_return_pct >= 0 ? '#4caf50' : '#f44336',
                    fontWeight: 600,
                  }}
                >
                  {period.cumulative_return_pct >= 0 ? '+' : ''}
                  {period.cumulative_return_pct.toFixed(2)}%
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default TimeAnalysis;
