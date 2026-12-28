export type StrengthRecord = {
  id: string;
  user_id: string;
  created_at: string;
  recorded_at: string | null;
  squat: number;
  deadlift: number;
  bench_press: number;
  ohp: number | null;
  total_weight: number;
  status: 'draft' | 'completed';
  squat_reps: number;
  deadlift_reps: number;
  bench_press_reps: number;
  ohp_reps: number;
};

export type WeightField = 'squat' | 'deadlift' | 'bench_press' | 'ohp';
