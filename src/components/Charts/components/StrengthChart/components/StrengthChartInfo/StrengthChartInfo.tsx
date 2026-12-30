import { InfoIcon } from 'lucide-react';

import styles from './StrengthChartInfo.module.scss';

export default function StrengthChartInfo() {
  return (
    <div className={styles.subtitleRow}>
      <p className={styles.subtitle}>
        스쿼트 최고 추정 1RM 기준 파워리프팅 권장 비율 대비 수치
      </p>

      <div className={styles.infoWrapper}>
        <InfoIcon size={15} className={styles.infoIcon} />
        <div className={styles.infoTooltip}>
          <p className={styles.infoTitle}>지표 계산 방식</p>
          <ul className={styles.infoList}>
            <li>
              <span>스쿼트</span>
              <strong>기준 (1.0)</strong>
            </li>
            <li>
              <span>데드리프트</span>
              <strong>x 1.2</strong>
            </li>
            <li>
              <span>벤치프레스</span>
              <strong>x 0.75</strong>
            </li>
            <li>
              <span>OHP</span>
              <strong>x 0.5</strong>
            </li>
          </ul>
          <p className={styles.infoDesc}>
            전체 기록 중 종목별 최고 추정 1RM을 기준으로 비교해요. 공식 기준은
            아니며 밸런스 참고용 지표입니다.
          </p>
        </div>
      </div>
    </div>
  );
}
