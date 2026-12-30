import styles from './StrengthChartSummary.module.scss';

type Score = { subject: string; score: number };
type Props = { strongest: Score | null; weakest: Score | null };

export default function StrengthChartSummary({ strongest, weakest }: Props) {
  if (!strongest || !weakest || strongest.subject === weakest.subject) return null;

  return (
    <div className={styles.summary}>
      <div className={`${styles.summaryItem} ${styles.strong}`}>
        <span className={styles.summaryIcon}>💪</span>
        <div>
          <p className={styles.summaryLabel}>강점</p>
          <p className={styles.summaryValue}>
            {strongest.subject}{' '}
            <span>({strongest.score.toFixed(1)}%)</span>
          </p>
        </div>
      </div>

      <div className={`${styles.summaryItem} ${styles.weak}`}>
        <span className={styles.summaryIcon}>🎯</span>
        <div>
          <p className={styles.summaryLabel}>보완 필요</p>
          <p className={styles.summaryValue}>
            {weakest.subject} <span>({weakest.score.toFixed(1)}%)</span>
          </p>
        </div>
      </div>
    </div>
  );
}
