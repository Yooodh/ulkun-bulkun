import type { BodyweightChartDataItem } from '../../utils/bodyweightChartUtils';

import styles from './BodyweightChartSummary.module.scss';

type Props = { strongest: BodyweightChartDataItem | null; weakest: BodyweightChartDataItem | null };

export default function BodyweightChartSummary({ strongest, weakest }: Props) {
  if (!strongest || !weakest || strongest.subject === weakest.subject) return null;

  return (
  <div className={styles.summary}>
    <div className={`${styles.summaryItem} ${styles.strong}`}>
      <span className={styles.summaryIcon}>💪</span>
      <div>
        <p className={styles.summaryLabel}>강점</p>
        <p className={styles.summaryValue}>
          {strongest.subject}{' '}
          <span>({strongest.ratio.toFixed(2)}배)</span>
        </p>
      </div>
    </div>
    <div className={`${styles.summaryItem} ${styles.weak}`}>
      <span className={styles.summaryIcon}>🎯</span>
      <div>
        <p className={styles.summaryLabel}>보완 필요</p>
        <p className={styles.summaryValue}>
          {weakest.subject}{' '}
          <span>({weakest.ratio.toFixed(2)}배)</span>
        </p>
      </div>
    </div>
  </div>
  );
}
