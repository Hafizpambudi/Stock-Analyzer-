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
import { DrawdownPoint } from '../api';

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

interface DrawdownChartProps {
  data: DrawdownPoint[];
}

const DrawdownChart: React.FC<DrawdownChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return <div>No data available</div>;
  }

  const labels = data.map((_, index) => `Trade ${index + 1}`);
  const drawdowns = data.map((d) => d.drawdown_pct);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Drawdown (%)',
        data: drawdowns,
        borderColor: 'rgb(244, 67, 54)',
        backgroundColor: 'rgba(244, 67, 54, 0.2)',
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
        callbacks: {
          label: (context: any) => {
            return `Drawdown: ${context.parsed.y.toFixed(2)}%`;
          },
        },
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
    <div style={{ height: '300px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

export default DrawdownChart;
