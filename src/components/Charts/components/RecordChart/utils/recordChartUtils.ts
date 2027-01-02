import { calc1RM } from '@/shared/utils/recordUtils';
import { parseDateValue } from '@/shared/utils/dateUtils';

import { LIFTS } from '@/shared/constants/lifts';

import type { StrengthRecord, WeightField } from '@/shared/types/record';

import { formatLongDate } from '../../../utils/chartDateUtils';

export type ChartDataPoint = StrengthRecord & {
  fullDate: string;
  xKey: string;
  timestamp: number;
  squat_1rm: number;
  deadlift_1rm: number;
  bench_press_1rm: number;
  ohp_1rm: number;
  total_1rm: number;
};

export type ChartSeriesKey = WeightField | 'total_weight';

export type ChartPart = {
  key: ChartSeriesKey;
  rmKey: keyof ChartDataPoint;
  label: string;
  color: string;
};

type Lift1RmKey = Extract<keyof ChartDataPoint, `${WeightField}_1rm`>;

export const getLift1RmKey = (key: WeightField): Lift1RmKey =>
  `${key}_1rm` as Lift1RmKey;

export function buildRecordChartData(
  records: StrengthRecord[],
  activePartKey: ChartSeriesKey,
): ChartDataPoint[] {
  return records
    .map((record) => ({
      record,
      date: parseDateValue(record.recorded_at || record.created_at),
      createdAt: parseDateValue(record.created_at),
    }))
    .filter(({ record, date }) => {
      if (Number.isNaN(date.getTime())) return false;
      if (activePartKey === 'total_weight') {
        return LIFTS.filter((lift) => lift.includeInTotal).every((lift) => {
          const weight = record[lift.key];
          return typeof weight === 'number' && weight > 0;
        });
      }
      const value = record[activePartKey];
      return typeof value === 'number' && value > 0;
    })
    .sort((a, b) => {
      const timeDifference = a.date.getTime() - b.date.getTime();
      if (timeDifference !== 0) return timeDifference;

      const createdAtA = a.createdAt.getTime();
      const createdAtB = b.createdAt.getTime();
      const sortableCreatedAtA = Number.isNaN(createdAtA) ? 0 : createdAtA;
      const sortableCreatedAtB = Number.isNaN(createdAtB) ? 0 : createdAtB;
      return sortableCreatedAtA - sortableCreatedAtB;
    })
    .map(({ record, date }) => {
      const lift1Rms = Object.fromEntries(
        LIFTS.map((lift) => {
          const weight = record[lift.key] ?? 0;
          return [
            getLift1RmKey(lift.key),
            calc1RM(weight, record[lift.repsKey] ?? 1),
          ];
        }),
      ) as Pick<
        ChartDataPoint,
        'squat_1rm' | 'deadlift_1rm' | 'bench_press_1rm' | 'ohp_1rm'
      >;
      const total1rm = LIFTS.filter((lift) => lift.includeInTotal).reduce(
        (total, lift) => total + lift1Rms[getLift1RmKey(lift.key)],
        0,
      );

      return {
        ...record,
        fullDate: formatLongDate(date),
        xKey: record.recorded_at
          ? `${record.recorded_at}_${record.created_at}`
          : record.created_at,
        timestamp: date.getTime(),
        ...lift1Rms,
        total_1rm: total1rm,
      };
    });
}
