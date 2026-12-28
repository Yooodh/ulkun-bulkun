'use client';

import { useState, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import Empty from '@/shared/components/Empty/Empty';
import Loading from '@/shared/components/Loading/Loading';
import { ConfirmToast } from '@/shared/components/ConfirmToast/ConfirmToast';

import { useAuth } from '@/shared/hooks/useAuth';
import { useProfile } from '@/shared/hooks/useProfile';
import { useRecords } from '@/shared/hooks/useRecords';
import { useSubscription } from '@/shared/hooks/useSubscription';

import CharacterView from './components/CharacterView/CharacterView';
import ProfileEdit from './components/ProfileEdit/ProfileEdit';
import ProfileInfo from './components/ProfileInfo/ProfileInfo';
import StatsSection from './components/StatsSection/StatsSection';
import ActionsSection from './components/ActionsSection/ActionsSection';

import { useProfileUpdate } from './hooks/useProfileUpdate';
import { useNotificationToggle } from './hooks/useNotificationToggle';

import { calculateTotalPR } from './utils/profileUtils';

import styles from './Profile.module.scss';

type ProfileProps = {
  userId?: string;
  readOnly?: boolean;
};

const subscribeToNothing = () => () => {};

export default function Profile({ userId, readOnly = false }: ProfileProps) {
  const { user } = useAuth();
  const targetId = userId || user?.id;

  const { data: profile, isLoading: loading, isFetched } = useProfile(targetId);
  const {
    records,
    loading: recordsLoading,
    isReady: recordsReady,
    isError: recordsError,
  } = useRecords(targetId);

  const { saveFullProfile } = useProfileUpdate(user!);

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [stage, setStage] = useState<1 | 2>(1);

  const {
    isSubscribed,
    toggling: isSubscribing,
    toggle: handleSubscribe,
  } = useSubscription(targetId, user?.id);

  const isMyProfile = !userId || userId === user?.id;
  const canEdit = isMyProfile && user && !readOnly;
  const isLoggedIn = !!user;

  const {
    isNotificationOn,
    loading: notificationLoading,
    loadError: notificationLoadError,
    toggle: handleNotificationToggle,
  } = useNotificationToggle(isMyProfile ? user?.id : null);

  const mounted = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const { resolvedTheme, setTheme } = useTheme();
  const isDarkMode = mounted && resolvedTheme === 'dark';
  const handleToggleDarkMode = () => setTheme(isDarkMode ? 'light' : 'dark');

  const queryClient = useQueryClient();

  // 프로필 업데이트
  const handleUpdate = async (
    nickname: string,
    avatar_url: string,
    status_message: string,
    weight: number | null,
    gender: 'male' | 'female' | null,
    birthDate: string | null,
  ) => {
    if (!profile) return;
    queryClient.setQueryData(
      ['profile', targetId],
      (current: typeof profile) =>
        current
          ? {
              ...current,
              nickname,
              avatar_url,
              status_message,
              weight,
              gender,
              birth_date: birthDate,
            }
          : current,
    );
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['profile', targetId] }),
      queryClient.invalidateQueries({ queryKey: ['users'] }),
    ]);
    setIsEditing(false);
  };

  // 공개/비공개
  const handleTogglePublic = () => {
    if (!profile || !canEdit) return;

    const nextPublicStatus = !profile.is_public;

    const confirmMessage = nextPublicStatus
      ? '내 기록을 공유하고 함께 운동해볼까요?'
      : '내 기록을 비밀로 유지할까요?';

    ConfirmToast(
      confirmMessage,
      async () => {
        const success = await saveFullProfile(
          profile.nickname,
          profile.status_message,
          profile.avatar_url,
          nextPublicStatus,
          profile.weight,
          profile.gender,
          profile.birth_date,
        );

        if (success) {
          queryClient.invalidateQueries({ queryKey: ['profile', targetId] });
          queryClient.invalidateQueries({ queryKey: ['users'] });

          toast.info(
            nextPublicStatus
              ? '프로필이 전체 공개로 설정되었습니다.'
              : '프로필이 비공개로 설정되었습니다.',
            { id: 'profile-public' },
          );
        }
      },
      undefined,
      'profile-public-confirm',
    );
  };

  const cycleStage = () => {
    if (isEditing) return;
    setStage((prev) => (prev === 1 ? 2 : 1));
  };

  // 공유
  const handleShare = async () => {
    if (!profile) return;
    const shareData = {
      title: `${profile.nickname}님의 프로필`,
      text: profile.status_message,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.info('프로필 링크가 클립보드에 복사되었습니다!', {
          id: 'profile-share',
        });
      }
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      console.error('공유 실패:', error);
      toast.error('공유에 실패했어요.', { id: 'profile-share-error' });
    }
  };

  if (isFetched && !loading && !profile)
    return <Empty message='프로필 정보를 불러올 수 없어요.' />;

  const isPageLoading =
    loading || (!!targetId && !recordsReady && !recordsError);

  if (isPageLoading) {
    return (
      <div className={styles.profileContainer}>
        <div className={styles.fullLoading}>
          <Loading size='lg' message='프로필을 불러오고 있어요!' />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.profileContainer}>
      <div className={styles.characterSection}>
        <CharacterView
          totalPR={calculateTotalPR(records)}
          userId={targetId}
          backgroundColor={profile?.background_color}
          canEdit={!!canEdit}
        />
      </div>

      <div
        className={`${styles.infoSection} ${styles[`stage${stage}`]} ${isEditing ? styles.isEditing : ''}`}
      >
        <div className={styles.infoHeader} onClick={cycleStage}>
          {!isEditing && (
            <div className={styles.handle}>
              <div className={styles.handleBar} />
            </div>
          )}

          <div className={styles.infoTitle}>
            {isEditing ? (
              <div className={styles.editTitle} />
            ) : profile ? (
              <ProfileInfo
                nickname={profile.nickname}
                avatarUrl={profile.avatar_url}
                status={profile.status_message}
                gender={profile.gender}
              />
            ) : null}
          </div>
        </div>

        <div className={styles.infoContent}>
          <div className={styles.contentBox}>
            {isEditing && profile ? (
              <ProfileEdit
                user={user!}
                initialNickname={profile.nickname}
                initialAvatar={profile.avatar_url}
                initialStatus={profile.status_message}
                initialIsPublic={profile.is_public}
                initialWeight={profile.weight}
                initialGender={profile.gender}
                initialBirthDate={profile.birth_date}
                onUpdate={handleUpdate}
                onEditingChange={setIsEditing}
              />
            ) : (
              <div className={styles.contentDetails}>
                <StatsSection
                  records={records}
                  loading={recordsLoading}
                  onClick={() => setStage(1)}
                />
                <ActionsSection
                  onShare={handleShare}
                  onEditProfile={() => {
                    setStage(2);
                    setIsEditing(true);
                  }}
                  onTogglePublic={handleTogglePublic}
                  onSubscribe={handleSubscribe}
                  isSubscribing={isSubscribing}
                  onToggleNotification={handleNotificationToggle}
                  onToggleDarkMode={handleToggleDarkMode}
                  isPublic={profile?.is_public}
                  isSubscribed={isSubscribed}
                  isNotificationOn={isNotificationOn}
                  isNotificationDisabled={
                    notificationLoading || notificationLoadError
                  }
                  isDarkMode={isDarkMode}
                  readOnly={!canEdit}
                  isLoggedIn={isLoggedIn}
                  isMyProfile={isMyProfile}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
