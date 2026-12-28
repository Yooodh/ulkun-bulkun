import { useMemo } from 'react';

import { LIFTS } from '@/shared/constants/lifts';

import type { StrengthRecord, WeightField } from '@/shared/types/record';

import { getBest1RM } from '../utils/bestRecords';

type BestRecords = Record<WeightField, number>;

export function useBestRecords(records: StrengthRecord[]) {
  const bestRecords = useMemo(() => {
    if (!records.length) return null;

    return Object.fromEntries(
      LIFTS.map((lift) => [
        lift.key,
        getBest1RM(records, lift.key, lift.repsKey),
      ]),
    ) as BestRecords;
  }, [records]);

  const hasBigThree =
    !!bestRecords &&
    LIFTS.filter((lift) => lift.includeInTotal).every(
      (lift) => bestRecords[lift.key] > 0,
    );

  return { bestRecords, hasBigThree };
}
