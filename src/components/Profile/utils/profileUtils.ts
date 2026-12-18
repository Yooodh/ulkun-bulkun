import { getBestRecord } from '@/utils/recordUtils';

import type { StrengthRecord } from '@/types/record';

export const calculateTotalPR = (records: StrengthRecord[]): number => {
  if (!records.length) return 0;

  return (
    getBestRecord(records, 'squat').value +
    getBestRecord(records, 'bench_press').value +
    getBestRecord(records, 'deadlift').value
  );
};
