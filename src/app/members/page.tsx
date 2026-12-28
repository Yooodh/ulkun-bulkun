'use client';

import Button from '@/shared/components/Button/Button';
import Empty from '@/shared/components/Empty/Empty';
import Loading from '@/shared/components/Loading/Loading';
import NavBar from '@/shared/components/NavBar/NavBar';
import Pagination from '@/shared/components/Pagination/Pagination';

import { useAuth } from '@/shared/hooks/useAuth';

import UserCard from './components/UserCard/UserCard';

import { useMySubscribers } from './hooks/useMySubscribers';
import { useMySubscriptions } from './hooks/useMySubscriptions';
import { useMembersView } from './hooks/useMembersView';
import { useUsers } from './hooks/useUsers';

import type { GenderGroupKey } from './types';

import styles from './Members.module.scss';

const GENDER_GROUP_PAGE_SIZE = 4;

const GENDER_GROUPS: { key: GenderGroupKey; label: string }[] = [
  { key: 'male', label: '남성' },
  { key: 'female', label: '여성' },
  { key: 'unknown', label: '미설정' },
];

export default function MembersPage() {
  const { user } = useAuth();

  const { users, loading } = useUsers();
  const { subscribedIds, loading: subsLoading } = useMySubscriptions(user?.id);
  const { subscriberIds, loading: subscribersLoading } = useMySubscribers(
    user?.id,
  );

  const {
    activeFilter,
    groupPages,
    filteredUsers,
    groupedUsers,
    emptyContent,
    handleFilterChange,
    handleGroupPageChange,
  } = useMembersView({
    users,
    subscribedIds,
    subscriberIds,
    isLoggedIn: !!user,
  });

  if (loading || subsLoading || subscribersLoading)
    return (
      <Loading size='lg' fullHeight={true} message='울끈불끈이들 입장 중!' />
    );

  return (
    <div className={styles.membersContainer}>
      <NavBar href='/' label='대시보드로 돌아가기' />
      {user && (
        <div className={styles.filterTabs}>
          <Button
            variant='toggle'
            shape='round'
            color='muted'
            active={activeFilter === 'all'}
            onClick={() => handleFilterChange('all')}
          >
            전체보기
          </Button>
          <Button
            variant='toggle'
            shape='round'
            active={activeFilter === 'subscribers'}
            onClick={() => handleFilterChange('subscribers')}
          >
            팔로워 {subscriberIds.size}
          </Button>
          <Button
            variant='toggle'
            shape='round'
            active={activeFilter === 'subscribed'}
            onClick={() => handleFilterChange('subscribed')}
          >
            팔로잉 {subscribedIds.size}
          </Button>
        </div>
      )}

      {filteredUsers.length === 0 ? (
        <Empty
          message={emptyContent.message}
          subMessage={emptyContent.subMessage}
          fullHeight={true}
        />
      ) : (
        <div className={styles.genderSections}>
          {GENDER_GROUPS.map(({ key, label }) => {
            const groupList = groupedUsers[key];
            if (groupList.length === 0) return null;

            const currentPage = groupPages[key];
            const paginated = groupList.slice(
              (currentPage - 1) * GENDER_GROUP_PAGE_SIZE,
              currentPage * GENDER_GROUP_PAGE_SIZE,
            );

            return (
              <section key={key} className={styles.genderSection}>
                <h2 className={styles.genderSectionTitle}>
                  {label} <span>{groupList.length}</span>
                </h2>

                <div className={styles.userRow}>
                  {paginated.map((u) => (
                    <UserCard
                      key={u.id}
                      user={u}
                      isSubscribed={subscribedIds.has(u.id)}
                    />
                  ))}
                </div>

                {groupList.length > GENDER_GROUP_PAGE_SIZE && (
                  <div className={styles.paginationSection}>
                    <Pagination
                      totalCount={groupList.length}
                      pageSize={GENDER_GROUP_PAGE_SIZE}
                      currentPage={currentPage}
                      onPageChange={(page) => handleGroupPageChange(key, page)}
                    />
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
