import type { UserSummary } from '../types';

export const getDisplayDate = (
  isPublic: boolean | undefined,
  lastActivity: string,
  formatter: (date: string) => string,
): string => {
  if (isPublic === false) return '비공개';
  return !lastActivity ? '없음' : formatter(lastActivity);
};

export const getCombinedTotalFromUser = (user: UserSummary): string => {
  if (user.is_public === false) return '비공개';

  const total =
    (user.max_squat ?? 0) + (user.max_bench ?? 0) + (user.max_deadlift ?? 0);
  if (total > 0) return `${total}kg`;
  if (user.max_total) return `${user.max_total}kg`;
  return '기록 없음';
};
