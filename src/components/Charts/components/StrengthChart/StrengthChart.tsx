'use client';

import { useMemo, useEffect } from 'react';
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import { useAuth } from '@/shared/hooks/useAuth';
import { useProfile } from '@/shared/hooks/useProfile';
import { useRecords } from '@/shared/hooks/useRecords';

import { LIFTS } from '@/shared/constants/lifts';

import StrengthChartInfo from './components/StrengthChartInfo/StrengthChartInfo';
import StrengthChartScoreList from './components/StrengthChartScoreList/StrengthChartScoreList';
import StrengthChartSummary from './components/StrengthChartSummary/StrengthChartSummary';

import ChartState from '../ChartState/ChartState';
import ChartTooltip from '../ChartTooltip/ChartTooltip';

import { useBestRecords } from '../../hooks/useBestRecords';

import {
  getLiftColor,
  type LiftSubject,
} from '../../constants/strengthStandards';

import styles from './StrengthChart.module.scss';

type StrengthChartProps = {
  userId?: string;
  isActive?: boolean;
  onHasDataChange?: (hasData: boolean) => void;
};

const STANDARD_RATIOS: Record<string, number> = {
  스쿼트: 1.0,
  데드: 1.2,
  벤치: 0.75,
  OHP: 0.5,
};

const LABEL_OFFSET: Record<string, { dx: number; dy: number }> = {
  스쿼트: { dx: 0, dy: -10 },
  데드: { dx: 14, dy: 0 },
  벤치: { dx: 0, dy: 10 },
  OHP: { dx: -14, dy: 0 },
};

const CustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: {
    payload: {
      subject: string;
      score: number;
      my1RM: number;
      standard: number;
    };
  }[];
}) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;

    return (
      <ChartTooltip
        title={d.subject}
        titleColor={getLiftColor(d.subject as LiftSubject)}
        rows={[
          {
            label: '기준 대비',
            value: `${d.score.toFixed(1)}%`,
            valueColor:
              d.score >= 100 ? 'var(--color-primary)' : 'var(--color-danger)',
          },
          { label: '최고 추정 1RM', value: `${d.my1RM}kg` },
          { label: '기준값', value: `${d.standard}kg` },
        ]}
      />
    );
  }

  return null;
};

export default function StrengthChart({
  userId,
  isActive = true,
  onHasDataChange,
}: StrengthChartProps) {
  const { user } = useAuth();
  const targetId = userId || user?.id;

  const { data: records = [], isLoading: recordsLoading } =
    useRecords(targetId);
  const { isLoading: profileLoading } = useProfile(targetId);

  const isReadOnly = !!userId;
  const isPageLoading = recordsLoading || (isReadOnly && profileLoading);

  const { bestRecords, hasBigThree: hasEnoughData } = useBestRecords(records);

  const chartData = useMemo(() => {
    if (!bestRecords) return [];

    const squatBase = bestRecords.squat;

    const items = LIFTS.map((lift) => ({
      subject: lift.shortLabel,
      my1RM: bestRecords[lift.key],
    }));

    return items.map((item) => {
      const standardVal = Math.round(squatBase * STANDARD_RATIOS[item.subject]);
      const score = standardVal > 0 ? (item.my1RM / standardVal) * 100 : 0;

      return {
        subject: item.subject,
        score: Math.min(Math.round(score * 10) / 10, 200),
        my1RM: item.my1RM,
        standard: standardVal,
        fullMark: 150,
      };
    });
  }, [bestRecords]);

  useEffect(() => {
    if (!isPageLoading) {
      onHasDataChange?.(hasEnoughData);
    }
  }, [isPageLoading, hasEnoughData, onHasDataChange]);

  const strongest = chartData.length
    ? chartData.reduce((a, b) => (a.score > b.score ? a : b))
    : null;

  const weakest = chartData.length
    ? chartData.reduce((a, b) => (a.score < b.score ? a : b))
    : null;

  return (
    <div className={styles.container}>
      <StrengthChartInfo />

      <div className={styles.contentWrapper}>
        <ChartState
          isLoading={isPageLoading}
          loadingMessage='밸런스를 분석하고 있어요'
          empty={
            hasEnoughData
              ? null
              : {
                  message: '밸런스 분석을 위한 데이터가 부족합니다.',
                  subMessage: '스쿼트, 데드리프트, 벤치프레스 기록이 필요해요.',
                }
          }
        >
          <div className={styles.chartArea}>
            {isActive && (
              <ResponsiveContainer
                width='100%'
                height='100%'
                initialDimension={{ width: 320, height: 200 }}
              >
                <RadarChart
                  accessibilityLayer={false}
                  data={chartData}
                  margin={{ top: 10, right: 30, bottom: 10, left: 30 }}
                >
                  <PolarGrid stroke='var(--color-border-secondary)' />
                  <PolarAngleAxis
                    dataKey='subject'
                    tick={({ x, y, payload }) => {
                      const color =
                        getLiftColor(payload.value as LiftSubject) ??
                        'var(--color-text-muted)';
                      const { dx, dy } = LABEL_OFFSET[payload.value] ?? {
                        dx: 0,
                        dy: 0,
                      };

                      return (
                        <text
                          x={Number(x) + dx}
                          y={Number(y) + dy}
                          textAnchor='middle'
                          dominantBaseline='central'
                          fill={color}
                          fontSize={16}
                          fontWeight={600}
                        >
                          {payload.value}
                        </text>
                      );
                    }}
                  />

                  <Tooltip content={<CustomTooltip />} cursor={false} />

                  <Radar
                    name='기준'
                    dataKey={() => 100}
                    stroke='var(--color-border-secondary)'
                    fill='var(--color-border-secondary)'
                    fillOpacity={0.4}
                    strokeDasharray='4 4'
                    strokeWidth={1.5}
                    dot={false}
                  />

                  <Radar
                    name='수치'
                    dataKey='score'
                    stroke='var(--color-primary)'
                    fill='var(--color-primary)'
                    fillOpacity={0.2}
                    strokeWidth={2.5}
                    dot={{
                      r: 4,
                      fill: 'var(--color-primary)',
                      strokeWidth: 0,
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>

          <StrengthChartScoreList items={chartData} />
          <StrengthChartSummary strongest={strongest} weakest={weakest} />
        </ChartState>
      </div>
    </div>
  );
}
