'use client';

import { useMemo } from 'react';

import Loading from '@/shared/components/Loading/Loading';

import { formatDate } from '@/shared/utils/dateUtils';

import { LIFTS } from '@/shared/constants/lifts';

import { StrengthRecord } from '@/shared/types/record';

import { getBestRecord, calculateWeeklyStreak } from '../../utils/profileUtils';

import styles from './StatsSection.module.scss';

type StatsSectionProps = {
  records: StrengthRecord[];
  loading?: boolean;
  onClick?: () => void;
};

export default function StatsSection({
  records,
  loading,
  onClick,
}: StatsSectionProps) {
  const stats = useMemo(() => {
    const liftStats = LIFTS.map((lift) => ({
      label: lift.shortLabel,
      includeInTotal: lift.includeInTotal,
      ...getBestRecord(records, lift.key),
    }));

    return {
      bigThree: liftStats
        .filter((lift) => lift.includeInTotal)
        .reduce((total, lift) => total + lift.value, 0),
      weeklyStreak: calculateWeeklyStreak(records),
      sbdoStats: liftStats.map(({ label, value, date }) => ({
        label,
        value,
        date,
      })),
    };
  }, [records]);

  if (loading) return <Loading message='기록을 불러오고 있어요!' />;

  return (
    <div
      className={styles.statsContainer}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick?.();
        }
      }}
      role='button'
      tabIndex={0}
      aria-label='프로필 접기'
    >
      <div className={styles.streakBox}>
        <strong className={styles.statValue}>{stats.weeklyStreak}</strong>
        <label className={styles.statLabel}>🔥주 연속 기록🔥</label>
      </div>

      <div className={styles.mainStatBox}>
        <label className={styles.statLabel}>PR</label>
        <strong className={styles.statValue}>
          {stats.bigThree}
          {stats.bigThree > 0 && <span>kg</span>}
        </strong>
      </div>

      <div className={styles.recordsWrapper}>
        {stats.sbdoStats.map((s) => (
          <div key={s.label} className={styles.recordsBox}>
            <div className={styles.recordsHeader}>
              <label className={styles.recordsLabel}>{s.label}</label>
            </div>
            <strong className={styles.recordsValue}>
              {s.value}
              {s.value > 0 && <span>kg</span>}
            </strong>
            <span className={styles.recordsDate}>
              {s.date ? formatDate(s.date) : '기록 없음'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
