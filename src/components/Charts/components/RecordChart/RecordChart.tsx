'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  NameType,
  Payload,
  ValueType,
} from 'recharts/types/component/DefaultTooltipContent';

import { useAuth } from '@/shared/hooks/useAuth';
import { useRecords } from '@/shared/hooks/useRecords';
import { useProfile } from '@/shared/hooks/useProfile';

import {
  formatDate,
  parseDateValue,
  toSeoulInputDate,
} from '@/shared/utils/dateUtils';

import { LIFTS } from '@/shared/constants/lifts';

import RecordChartControls from './components/RecordChartControls/RecordChartControls';

import ChartState from '../ChartState/ChartState';

import { useRecordChartRange } from '../../hooks/useRecordChartRange';

import {
  buildRecordChartData,
  getLift1RmKey,
  type ChartDataPoint,
  type ChartPart,
} from './utils/recordChartUtils';

import { COLORS } from '../../constants/strengthStandards';

import styles from './RecordChart.module.scss';

type RecordChartProps = {
  userId?: string;
  isActive?: boolean;
  onHasDataChange?: (hasData: boolean) => void;
};

const PARTS: ChartPart[] = [
  {
    key: 'total_weight',
    rmKey: 'total_1rm',
    label: 'Total',
    color: COLORS.total_weight,
  },
  ...LIFTS.map((lift) => ({
    key: lift.key,
    rmKey: getLift1RmKey(lift.key),
    label: lift.shortLabel,
    color: COLORS[lift.key],
  })),
];

type ChartTooltipProps = {
  active?: boolean;
  payload?: Payload<ValueType, NameType>[];
  activePart: ChartPart;
  show1RM: boolean;
};

function ChartTooltip({
  active,
  payload,
  activePart,
  show1RM,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  const point = payload[0].payload as ChartDataPoint;
  return (
    <div className={styles.customTooltip}>
      <p className={styles.tooltipDate}>{point.fullDate}</p>
      <p className={styles.tooltipValue} style={{ color: payload[0].color }}>
        {`${activePart.label}: ${payload[0].value}kg${show1RM ? ' (추정 1RM)' : ''}`}
      </p>
    </div>
  );
}

function formatAxisDate(value: string, data: ChartDataPoint[]) {
  const index = data.findIndex((point) => point.xKey === value);
  const isEndpoint = index === 0 || index === data.length - 1;
  if (data.length > 5 && !isEndpoint) return '';

  const [year, month, day] = toSeoulInputDate(
    parseDateValue(value.split('_')[0]),
  ).split('-');
  const fullDate = `${year.slice(-2)}. ${month}. ${day}`;
  if (isEndpoint) return fullDate;
  if (data.length <= 5) return `${Number(month)}/${Number(day)}`;
  return fullDate;
}

export default function RecordChart({
  userId,
  isActive = true,
  onHasDataChange,
}: RecordChartProps) {
  const { user } = useAuth();
  const targetId = userId || user?.id;

  const { data: records = [], isLoading: recordsLoading } =
    useRecords(targetId);
  const { data: profile, isLoading: profileLoading } = useProfile(targetId);

  const [activePart, setActivePart] = useState<ChartPart>(PARTS[0]);
  const isReadOnly = !!userId;
  const displayName = profile?.nickname || '';

  const [show1RM, setShow1RM] = useState(false);
  const isPageLoading = recordsLoading || (isReadOnly && profileLoading);

  const chartData = useMemo(
    () => buildRecordChartData(records, activePart.key),
    [records, activePart],
  );
  const rangeControls = useRecordChartRange(chartData);
  const {
    range,
    isGestureActive,
    visibleData,
    shiftRange,
    jumpRange,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
    handlePointerDown,
    handlePointerMove,
    handlePointerEnd,
    handlePointerCancel,
    handlePointerLeave,
    handleClickCapture,
  } = rangeControls;

  const getSeriesValue = useCallback(
    (entry: ChartDataPoint) => {
      const value = show1RM ? entry[activePart.rmKey] : entry[activePart.key];
      return typeof value === 'number' && value !== 0 ? value : null;
    },
    [show1RM, activePart],
  );

  useEffect(() => {
    if (!isPageLoading) {
      onHasDataChange?.(chartData.length >= 2);
    }
  }, [isPageLoading, chartData.length, onHasDataChange]);

  return (
    <div className={styles.container}>
      {!isPageLoading && records.length >= 2 && (
        <RecordChartControls
          parts={PARTS}
          activePart={activePart}
          onPartChange={setActivePart}
          show1RM={show1RM}
          onShow1RMChange={setShow1RM}
          rangeControls={rangeControls}
        />
      )}

      <div className={styles.contentWrapper}>
        <ChartState
          isLoading={isPageLoading}
          loadingMessage='차트 데이터를 분석하고 있어요!'
          empty={
            chartData.length < 2
              ? {
                  message: isReadOnly
                    ? `${displayName}님의 차트 데이터가 부족합니다.`
                    : '최소 2개 이상의 기록이 필요합니다.',
                  subMessage: isReadOnly
                    ? '아직 등록된 기록이 충분하지 않아요.'
                    : '오늘의 운동을 기록하고 성장 곡선을 확인해보세요!',
                }
              : null
          }
        >
          {/* 차트 */}
          <div
            className={styles.chartArea}
            onTouchStartCapture={handleTouchStart}
            onTouchMoveCapture={handleTouchMove}
            onTouchEndCapture={handleTouchEnd}
            onTouchCancelCapture={handleTouchCancel}
            onPointerDownCapture={handlePointerDown}
            onPointerMoveCapture={handlePointerMove}
            onPointerUpCapture={handlePointerEnd}
            onPointerCancelCapture={handlePointerCancel}
            onPointerLeave={handlePointerLeave}
            onClickCapture={handleClickCapture}
          >
            {isActive && (
              <ResponsiveContainer
                width='100%'
                height='100%'
                initialDimension={{ width: 320, height: 200 }}
              >
                <ComposedChart
                  data={visibleData}
                  className={styles.chartWrapper}
                  margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
                >
                  <CartesianGrid
                    strokeDasharray='3 3'
                    vertical={false}
                    className={styles.chartGrid}
                  />
                  <XAxis
                    dataKey='xKey'
                    interval='preserveStartEnd'
                    tickFormatter={(value: string) =>
                      formatAxisDate(value, visibleData)
                    }
                    tick={{ className: styles.chartTick }}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis
                    domain={['dataMin - 10', 'dataMax + 10']}
                    tick={{ className: styles.chartTick }}
                    tickLine={false}
                    axisLine={false}
                    unit='kg'
                    width={45}
                  />
                  <Tooltip
                    active={isGestureActive ? false : undefined}
                    content={
                      <ChartTooltip activePart={activePart} show1RM={show1RM} />
                    }
                  />
                  <Area
                    type='monotone'
                    connectNulls={false}
                    dataKey={getSeriesValue}
                    stroke='none'
                    fill={activePart.color}
                    fillOpacity={0.2}
                    baseValue='dataMin'
                    pointerEvents='none'
                    isAnimationActive={false}
                    tooltipType='none'
                  />
                  <Line
                    name={activePart.label}
                    type='monotone'
                    connectNulls={false}
                    dataKey={getSeriesValue}
                    stroke={activePart.color}
                    strokeWidth={3}
                    dot={{ r: 4, fill: activePart.color, strokeWidth: 0 }}
                    activeDot={
                      isGestureActive ? false : { r: 6, strokeWidth: 0 }
                    }
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>

          <p className={styles.gestureHint}>
            두 손가락으로 확대·축소하고 한 손가락으로 좌우 이동할 수 있어요.
          </p>
          <div className={styles.rangeFooter}>
            <div className={styles.rangeNavGroup}>
              <button
                type='button'
                aria-label='맨 앞 기록 범위'
                onClick={() => jumpRange('start')}
                disabled={range.startIndex === 0}
              >
                <ChevronsLeft size={18} />
              </button>
              <button
                type='button'
                aria-label='이전 기록 범위'
                onClick={() => shiftRange(-1)}
                disabled={range.startIndex === 0}
              >
                <ChevronLeft size={18} />
              </button>
            </div>
            <div className={styles.rangeSummary}>
              <span className={styles.rangeCount}>
                {visibleData.length}개 기록
              </span>
              <span className={styles.rangeDate}>
                {visibleData.length
                  ? `${formatDate(new Date(visibleData[0].timestamp))} - ${formatDate(new Date(visibleData[visibleData.length - 1].timestamp))}`
                  : '기록 없음'}
              </span>
            </div>
            <div className={styles.rangeNavGroup}>
              <button
                type='button'
                aria-label='다음 기록 범위'
                onClick={() => shiftRange(1)}
                disabled={range.endIndex >= chartData.length - 1}
              >
                <ChevronRight size={18} />
              </button>
              <button
                type='button'
                aria-label='맨 뒤 기록 범위'
                onClick={() => jumpRange('end')}
                disabled={range.endIndex >= chartData.length - 1}
              >
                <ChevronsRight size={18} />
              </button>
            </div>
          </div>
        </ChartState>
      </div>
    </div>
  );
}
