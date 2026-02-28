import ReactECharts from 'echarts-for-react';
import { SENTIMENT_COLORS } from '@/constants/design';
import type { SentimentRatio } from '@/types';

interface SentimentPieChartProps {
  ratio: SentimentRatio;
}

export default function SentimentPieChart({ ratio }: SentimentPieChartProps) {
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}%',
    },
    legend: {
      bottom: '5%',
      left: 'center',
      textStyle: { color: '#172B4D', fontSize: 12 },
    },
    series: [
      {
        name: '감성 분석',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: true,
          position: 'inside',
          formatter: '{c}%',
          fontSize: 13,
          fontWeight: 'bold',
          color: '#fff',
        },
        data: [
          {
            value: ratio.positive,
            name: '긍정',
            itemStyle: { color: SENTIMENT_COLORS.positive },
          },
          {
            value: ratio.negative,
            name: '부정',
            itemStyle: { color: SENTIMENT_COLORS.negative },
          },
          {
            value: ratio.neutral,
            name: '중립',
            itemStyle: { color: SENTIMENT_COLORS.neutral },
          },
        ],
      },
    ],
  };

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-bold text-[#172B4D]">감성 비율</h2>
      <ReactECharts option={option} style={{ height: '280px' }} />
    </div>
  );
}
