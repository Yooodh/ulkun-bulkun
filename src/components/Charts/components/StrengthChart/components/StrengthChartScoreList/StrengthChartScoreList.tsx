import { getLiftColor, type LiftSubject } from '../../../../constants/strengthStandards';

import styles from './StrengthChartScoreList.module.scss';

type Props = { items: { subject: string; score: number }[] };

export default function StrengthChartScoreList({ items }: Props) {
  return (
    <div className={styles.scoreList}>
      {items.map((item) => {
        const isOver = item.score >= 100;
        const barWidth = Math.min(item.score, 150);

        return (
          <div key={item.subject} className={styles.scoreItem}>
            <span
              className={styles.scoreLabel}
              style={{ color: getLiftColor(item.subject as LiftSubject) }}
            >
              {item.subject}
            </span>

            <div className={styles.barWrapper}>
              <div
                className={`${styles.bar} ${isOver ? styles.over : styles.under}`}
                style={{ width: `${(barWidth / 150) * 100}%` }}
              />
              <div className={styles.baseline} />
            </div>

            <span
              className={`${styles.scoreValue} ${isOver ? styles.valueOver : styles.valueUnder}`}
            >
              {item.score.toFixed(1)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}
