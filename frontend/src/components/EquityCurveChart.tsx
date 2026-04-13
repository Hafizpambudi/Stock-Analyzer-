import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { EquityPoint } from '../api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface EquityCurveChartProps {
  data: EquityPoint[];
}

const EquityCurveChart: React.FC<EquityCurveChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return <div>No data available</div>;
  }

  const labels = data.map((_, index) => `Trade ${index + 1}`);
  const cumulativeReturns = data.map((d) => d.cumulative_return_pct);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Cumulative Return (%)',
        data: cumulativeReturns,
        borderColor: 'rgb(144, 202, 249)',
        backgroundColor: 'rgba(144, 202, 249, 0.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 2,
        pointHoverRadius: 5,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: '#90caf9',
        },
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#90caf9',
          maxTicksLimit: 10,
        },
        grid: {
          color: 'rgba(144, 202, 249, 0.1)',
        },
      },
      y: {
        ticks: {
          color: '#90caf9',
          callback: (value: any) => `${value}%`,
        },
        grid: {
          color: 'rgba(144, 202, 249, 0.1)',
        },
      },
    },
  };

  return (
    <div style={{ height: '400px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

export default EquityCurveChart;
