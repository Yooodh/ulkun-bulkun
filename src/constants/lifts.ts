import type { StrengthRecord, WeightField } from '@/types/record';

type LiftDefinition = {
  key: WeightField;
  repsKey: keyof Pick<
    StrengthRecord,
    'squat_reps' | 'deadlift_reps' | 'bench_press_reps' | 'ohp_reps'
  >;
  name: string;
  shortLabel: string;
  required: boolean;
  includeInTotal: boolean;
};

export const LIFTS = [
  {
    key: 'squat',
    repsKey: 'squat_reps',
    name: '스쿼트',
    shortLabel: '스쿼트',
    required: true,
    includeInTotal: true,
  },
  {
    key: 'deadlift',
    repsKey: 'deadlift_reps',
    name: '데드리프트',
    shortLabel: '데드',
    required: true,
    includeInTotal: true,
  },
  {
    key: 'bench_press',
    repsKey: 'bench_press_reps',
    name: '벤치프레스',
    shortLabel: '벤치',
    required: true,
    includeInTotal: true,
  },
  {
    key: 'ohp',
    repsKey: 'ohp_reps',
    name: 'OHP',
    shortLabel: 'OHP',
    required: false,
    includeInTotal: false,
  },
] as const satisfies readonly LiftDefinition[];

export type LiftSubject = (typeof LIFTS)[number]['shortLabel'];
