import type { Gender } from '../../../../constants/strengthStandards';

import styles from './BodyweightChartProfileBadge.module.scss';

type Props = { bodyweight: number | null; gender: Gender | null; age: number | null };

export default function BodyweightChartProfileBadge({ bodyweight, gender, age }: Props) {
  return (
  <div className={styles.bodyweightBadge}>
    <div className={styles.badgeItem}>
      <span className={styles.badgeLabel}>체중</span>
      <span className={styles.badgeValue}>{bodyweight}kg</span>
    </div>
    <span className={styles.badgeDivider} />
    <div className={styles.badgeItem}>
      <span className={styles.badgeLabel}>성별</span>
      <span className={styles.badgeValue}>
        {gender === 'female' ? '여성' : '남성'}
      </span>
    </div>
    <span className={styles.badgeDivider} />
    <div className={styles.badgeItem}>
      <span className={styles.badgeLabel}>나이</span>
      <span className={styles.badgeValue}>{age}세</span>
    </div>
  </div>
  );
}
