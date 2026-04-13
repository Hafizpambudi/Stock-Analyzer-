import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Assessment,
  Percent,
  ShowChart,
  Warning,
} from '@mui/icons-material';
import {
  getMetrics,
  getEquityCurve,
  getDrawdown,
  getReturnDistribution,
  Metrics,
  EquityPoint,
  DrawdownPoint,
  ReturnDistribution,
} from '../api';
import EquityCurveChart from '../components/EquityCurveChart';
import DrawdownChart from '../components/DrawdownChart';
import ReturnDistributionChart from '../components/ReturnDistributionChart';

const MetricCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactElement;
  color: string;
}> = ({ title, value, icon, color }) => (
  <Card
    sx={{
      background: `linear-gradient(135deg, ${color}22 0%, ${color}11 100%)`,
      border: `1px solid ${color}44`,
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: `0 8px 16px ${color}33`,
      },
    }}
  >
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Box sx={{ color, mr: 1 }}>{icon}</Box>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
      </Box>
      <Typography variant="h4" sx={{ fontWeight: 700, color }}>
        {value}
      </Typography>
    </CardContent>
  </Card>
);

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [equityCurve, setEquityCurve] = useState<EquityPoint[]>([]);
  const [drawdown, setDrawdown] = useState<DrawdownPoint[]>([]);
  const [distribution, setDistribution] = useState<ReturnDistribution | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [metricsData, equityData, drawdownData, distData] = await Promise.all([
          getMetrics(),
          getEquityCurve(),
          getDrawdown(),
          getReturnDistribution(),
        ]);
        setMetrics(metricsData);
        setEquityCurve(equityData.equity_curve);
        setDrawdown(drawdownData.drawdown);
        setDistribution(distData);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatIDR = (value: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number): string => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  if (!metrics) {
    return null;
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
        Performance Dashboard
      </Typography>

      {/* Key Metrics Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Trades"
            value={metrics.total_trades}
            icon={<Assessment />}
            color="#90caf9"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Win Rate"
            value={`${(metrics.win_rate * 100).toFixed(2)}%`}
            icon={<Percent />}
            color={metrics.win_rate > 0.5 ? '#4caf50' : '#ff9800'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total P&L"
            value={formatIDR(metrics.total_pnl)}
            icon={metrics.total_pnl >= 0 ? <TrendingUp /> : <TrendingDown />}
            color={metrics.total_pnl >= 0 ? '#4caf50' : '#f44336'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Cumulative Return"
            value={formatPercent(metrics.cumulative_return_pct)}
            icon={<ShowChart />}
            color={metrics.cumulative_return_pct >= 0 ? '#4caf50' : '#f44336'}
          />
        </Grid>
      </Grid>

      {/* Secondary Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Profit Factor"
            value={metrics.profit_factor.toFixed(2)}
            icon={<TrendingUp />}
            color={metrics.profit_factor > 1 ? '#4caf50' : '#f44336'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Sharpe Ratio"
            value={metrics.sharpe_ratio.toFixed(2)}
            icon={<ShowChart />}
            color={metrics.sharpe_ratio > 0 ? '#4caf50' : '#ff9800'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Max Drawdown"
            value={formatPercent(metrics.max_drawdown_pct)}
            icon={<Warning />}
            color="#f44336"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Expectancy"
            value={formatIDR(metrics.expectancy)}
            icon={metrics.expectancy >= 0 ? <TrendingUp /> : <TrendingDown />}
            color={metrics.expectancy >= 0 ? '#4caf50' : '#f44336'}
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Equity Curve
              </Typography>
              <EquityCurveChart data={equityCurve} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Return Distribution
              </Typography>
              {distribution && <ReturnDistributionChart data={distribution} />}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Drawdown Analysis
              </Typography>
              <DrawdownChart data={drawdown} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
