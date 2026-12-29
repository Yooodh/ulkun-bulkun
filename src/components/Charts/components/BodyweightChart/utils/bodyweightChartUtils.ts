import { LIFTS } from '@/shared/constants/lifts';

import type { WeightField } from '@/shared/types/record';

import {
  getStandardKg,
  type AgeBracket,
  type Gender,
  type LiftSubject,
} from '../../../constants/strengthStandards';

export type BodyweightChartDataItem = {
  subject: LiftSubject;
  ratio: number;
  my1RM: number;
  standard: number;
  standardKg: number;
  score: number;
  fullMark: number;
};

type BuildBodyweightChartDataOptions = {
  bestRecords: Record<WeightField, number> | null;
  bodyweight: number | null;
  gender: Gender | null;
  ageBracket: AgeBracket | null;
};

export const buildBodyweightChartData = ({
  bestRecords,
  bodyweight,
  gender,
  ageBracket,
}: BuildBodyweightChartDataOptions): BodyweightChartDataItem[] => {
  if (!bestRecords || !bodyweight || !gender || !ageBracket) return [];

  return LIFTS.map((lift) => {
    const my1RM = bestRecords[lift.key];
    const ratio = my1RM > 0 ? Math.round((my1RM / bodyweight) * 100) / 100 : 0;
    const standardKg = getStandardKg(
      gender,
      lift.shortLabel,
      ageBracket,
      bodyweight,
    );
    const standard =
      standardKg > 0 ? Math.round((standardKg / bodyweight) * 100) / 100 : 0;
    const score =
      standardKg > 0 ? Math.round((my1RM / standardKg) * 1000) / 10 : 0;

    return {
      subject: lift.shortLabel,
      ratio,
      my1RM,
      standard,
      standardKg,
      score: Math.min(score, 200),
      fullMark: 150,
    };
  });
};
