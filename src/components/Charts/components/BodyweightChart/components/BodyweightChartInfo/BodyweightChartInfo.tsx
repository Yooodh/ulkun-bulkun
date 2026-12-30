import { InfoIcon } from 'lucide-react';

import { LIFTS } from '@/shared/constants/lifts';

import { getStandardKg, getReferenceBodyweight, type Gender, type AgeBracket } from '../../../../constants/strengthStandards';

import styles from './BodyweightChartInfo.module.scss';

type Props = { bodyweight: number | null; gender: Gender | null; ageBracket: AgeBracket | null };

export default function BodyweightChartInfo({ bodyweight, gender, ageBracket }: Props) {
  const infoGender: Gender = gender ?? 'male';
  const infoBodyweight = bodyweight ?? getReferenceBodyweight(infoGender);
  const infoAgeBracket: AgeBracket = ageBracket ?? '18-39';

  return (
  <div className={styles.subtitleRow}>
    <p className={styles.subtitle}>
      체중 대비 1RM 배수 기준 중급자 목표치 달성률
    </p>
    <div className={styles.infoWrapper}>
      <InfoIcon size={15} className={styles.infoIcon} />
      <div className={styles.infoTooltip}>
        <p className={styles.infoTitle}>
          {infoGender === 'female' ? '여성' : '남성'}
          {ageBracket ? ` ${ageBracket}세` : ''}{' '}
          {bodyweight ? `${bodyweight}kg` : `${infoBodyweight}kg 참고`}{' '}
          중급자 목표 기준
        </p>
        <ul className={styles.infoList}>
          {LIFTS.map(({ shortLabel, name }) => {
            const adjustedKg = getStandardKg(
              infoGender,
              shortLabel,
              infoAgeBracket,
              infoBodyweight,
            );
            const multiple =
              Math.round((adjustedKg / infoBodyweight) * 100) / 100;
            return (
              <li key={shortLabel}>
                <span>{name}</span>
                <strong>
                  {adjustedKg}kg (x{multiple.toFixed(2)})
                </strong>
              </li>
            );
          })}
        </ul>
        <p className={styles.infoDesc}>
          ExRx.net 근력 기준(성인{' '}
          {infoGender === 'female' ? '여성' : '남성'}{' '}
          {ageBracket ?? '18-39'}세)을 체중 구간별로 보간한 값입니다.
          체급·훈련 경력에 따라 다를 수 있어요.
          {!bodyweight &&
            ' (체중 미등록 상태라 참고용 체중 기준으로 표시 중이에요)'}
        </p>
      </div>
    </div>
  </div>
  );
}
