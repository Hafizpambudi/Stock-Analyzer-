import React from 'react';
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
import { ReturnDistribution } from '../api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface ReturnDistributionChartProps {
  data: ReturnDistribution;
}

const ReturnDistributionChart: React.FC<ReturnDistributionChartProps> = ({ data }) => {
  if (!data || data.counts.length === 0) {
    return <div>No data available</div>;
  }

  const labels = data.bin_edges.slice(0, -1).map((edge, i) => {
    const nextEdge = data.bin_edges[i + 1];
    return `${edge.toFixed(1)}% - ${nextEdge.toFixed(1)}%`;
  });

  const backgroundColor = labels.map((_, i) => {
    const midPoint = (data.bin_edges[i] + data.bin_edges[i + 1]) / 2;
    return midPoint >= 0
      ? 'rgba(76, 175, 80, 0.7)'
      : 'rgba(244, 67, 54, 0.7)';
  });

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Number of Trades',
        data: data.counts,
        backgroundColor,
        borderColor: backgroundColor.map((c) => c.replace('0.7', '1')),
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          title: (items: any) => {
            return `Return Range: ${labels[items[0].dataIndex]}`;
          },
          label: (context: any) => {
            return `Trades: ${context.parsed.y}`;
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
          font: {
            size: 10,
          },
        },
        grid: {
          color: 'rgba(144, 202, 249, 0.1)',
        },
      },
      y: {
        ticks: {
          color: '#90caf9',
          stepSize: 1,
        },
        grid: {
          color: 'rgba(144, 202, 249, 0.1)',
        },
        title: {
          display: true,
          text: 'Frequency',
          color: '#90caf9',
        },
      },
    },
  };

  return (
    <div style={{ height: '300px' }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default ReturnDistributionChart;
