'use client';

import Avatar from '@/components/shared/Avatar/Avatar';
import GenderBadge from '@/components/shared/GenderBadge/GenderBadge';

import styles from './ProfileInfo.module.scss';

type ProfileInfoProps = {
  nickname: string;
  avatarUrl: string | null | undefined;
  status: string;
  gender?: 'male' | 'female' | null;
};

export default function ProfileInfo({
  nickname,
  avatarUrl,
  status,
  gender,
}: ProfileInfoProps) {
  return (
    <div className={styles.infoContainer}>
      <div className={styles.avatarWrapper}>
        <Avatar
          src={avatarUrl}
          alt={`${nickname}님의 프로필`}
          size={85}
          priority
        />
      </div>
      <div className={styles.nameWrapper}>
        <div className={styles.textGroup}>
          <span className={styles.subText}>{status}</span>
          <h2 className={styles.nickname}>
            {nickname}
            <GenderBadge gender={gender} size='medium' />
          </h2>
        </div>
      </div>
    </div>
  );
}
