/**
 * 1RM 계산 (Epley 공식)
 * 고반복(12회 초과)은 근지구력의 영역이므로 1RM 추정 오차가 커집니다. (최대 15회로 제한 권장)
 */
export const calc1RM = (weight: number, reps: number): number => {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return weight;

  const effectiveReps = Math.min(reps, 15);
  return Math.round(weight * (1 + effectiveReps / 30));
};
