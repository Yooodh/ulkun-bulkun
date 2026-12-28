import { calc1RM } from '@/shared/utils/recordUtils';

import type { StrengthRecord, WeightField } from '@/shared/types/record';

type LiftRepsField = Extract<keyof StrengthRecord, `${WeightField}_reps`>;

export const getBest1RM = (
  records: StrengthRecord[],
  weightKey: WeightField,
  repsKey: LiftRepsField,
): number => {
  if (!records.length) return 0;

  return records.reduce((best, record) => {
    const rawWeight = record[weightKey];
    const rawReps = record[repsKey];
    const weight = typeof rawWeight === 'number' ? rawWeight : 0;
    const reps = typeof rawReps === 'number' ? rawReps : 1;
    const current1RM = calc1RM(weight, reps);
    return current1RM > best ? current1RM : best;
  }, 0);
};
