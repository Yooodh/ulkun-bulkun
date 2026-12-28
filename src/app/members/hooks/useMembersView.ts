import { useMemo, useState } from 'react';

import {
  filterMembers,
  getMembersEmptyContent,
  groupMembers,
  sortMembers,
} from '../utils/membersUtils';

import type { FilterType, GenderGroupKey, UserSummary } from '../types';

type UseMembersViewOptions = {
  users: UserSummary[];
  subscribedIds: ReadonlySet<string>;
  subscriberIds: ReadonlySet<string>;
  isLoggedIn: boolean;
};

const INITIAL_GROUP_PAGES: Record<GenderGroupKey, number> = {
  male: 1,
  female: 1,
  unknown: 1,
};

export function useMembersView({
  users,
  subscribedIds,
  subscriberIds,
  isLoggedIn,
}: UseMembersViewOptions) {
  const [filter, setFilter] = useState<FilterType>('all');
  const [groupPages, setGroupPages] = useState(INITIAL_GROUP_PAGES);
  const activeFilter = isLoggedIn ? filter : 'all';

  const sortedUsers = useMemo(() => sortMembers(users), [users]);
  const filteredUsers = useMemo(
    () =>
      filterMembers(sortedUsers, activeFilter, subscribedIds, subscriberIds),
    [sortedUsers, activeFilter, subscribedIds, subscriberIds],
  );
  const groupedUsers = useMemo(
    () => groupMembers(filteredUsers),
    [filteredUsers],
  );

  const handleFilterChange = (next: FilterType) => {
    setFilter(next);
    setGroupPages(INITIAL_GROUP_PAGES);
  };

  const handleGroupPageChange = (key: GenderGroupKey, page: number) => {
    setGroupPages((previous) => ({ ...previous, [key]: page }));
  };

  return {
    activeFilter,
    groupPages,
    filteredUsers,
    groupedUsers,
    emptyContent: getMembersEmptyContent(activeFilter),
    handleFilterChange,
    handleGroupPageChange,
  };
}
