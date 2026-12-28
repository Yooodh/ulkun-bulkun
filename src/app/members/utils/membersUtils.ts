import type { EmptyContent, FilterType, GenderGroupKey, UserSummary } from '../types';

const getGenderGroup = (user: UserSummary): GenderGroupKey => {
  if (user.gender === 'male') return 'male';
  if (user.gender === 'female') return 'female';
  return 'unknown';
};

export const sortMembers = (users: UserSummary[]): UserSummary[] =>
  [...users].sort((a, b) => {
    if (a.is_public !== b.is_public) return a.is_public ? -1 : 1;

    const totalA =
      (a.max_squat || 0) + (a.max_bench || 0) + (a.max_deadlift || 0);
    const totalB =
      (b.max_squat || 0) + (b.max_bench || 0) + (b.max_deadlift || 0);

    const finalA = totalA || a.max_total || 0;
    const finalB = totalB || b.max_total || 0;

    return finalB - finalA;
  });

export const filterMembers = (
  users: UserSummary[],
  filter: FilterType,
  subscribedIds: ReadonlySet<string>,
  subscriberIds: ReadonlySet<string>,
): UserSummary[] => {
  if (filter === 'subscribed') {
    return users.filter((user) => subscribedIds.has(user.id));
  }
  if (filter === 'subscribers') {
    return users.filter((user) => subscriberIds.has(user.id));
  }
  return users;
};

export const groupMembers = (
  users: UserSummary[],
): Record<GenderGroupKey, UserSummary[]> => {
  const groups: Record<GenderGroupKey, UserSummary[]> = {
    male: [],
    female: [],
    unknown: [],
  };
  users.forEach((user) => groups[getGenderGroup(user)].push(user));
  return groups;
};

export const getMembersEmptyContent = (filter: FilterType): EmptyContent => {
  switch (filter) {
    case 'subscribed':
      return {
        message: '아직 팔로우한 멤버가 없어요.',
        subMessage: '팔로우한 멤버의 운동 기록을 알림으로 받아보세요!',
      };
    case 'subscribers':
      return {
        message: '아직 팔로워가 없어요.',
        subMessage: '꾸준히 운동 기록을 남기고 팔로워를 늘려보세요!',
      };
    default:
      return { message: '표시할 멤버가 없어요.' };
  }
};
