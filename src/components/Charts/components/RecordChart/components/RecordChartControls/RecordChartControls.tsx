import { InfoIcon } from 'lucide-react';

import Button from '@/shared/components/Button/Button';
import DropdownSelect from '@/shared/components/DropdownSelect/DropdownSelect';

import { RANGE_OPTIONS, type RangePreset } from '../../../../hooks/useRecordChartRange';

import type { ChartPart } from '../../utils/recordChartUtils';

import styles from './RecordChartControls.module.scss';

type RecordChartControlsProps = {
  parts: ChartPart[];
  activePart: ChartPart;
  onPartChange: (part: ChartPart) => void;
  show1RM: boolean;
  onShow1RMChange: (show: boolean) => void;
  rangeControls: {
    rangePreset: RangePreset;
    isDatePickerOpen: boolean;
    customStart: string;
    setCustomStart: (date: string) => void;
    customEnd: string;
    setCustomEnd: (date: string) => void;
    activeRangeLabel: string;
    maxSelectableDate: string;
    setPresetRange: (preset: RangePreset) => void;
    applyCustomRange: () => void;
  };
};

export default function RecordChartControls({
  parts,
  activePart,
  onPartChange,
  show1RM,
  onShow1RMChange,
  rangeControls: {
    rangePreset,
    isDatePickerOpen,
    customStart,
    setCustomStart,
    customEnd,
    setCustomEnd,
    activeRangeLabel,
    maxSelectableDate,
    setPresetRange,
    applyCustomRange,
  },
}: RecordChartControlsProps) {
  return (
    <>
      <div className={styles.btnGroup}>
        {parts.map((part) => {
          const isSelected = activePart.key === part.key;
          return (
            <Button
              type='button'
              key={part.key}
              variant='toggle'
              size='md'
              shape='round'
              active={isSelected}
              onClick={() => onPartChange(part)}
              className={styles.partBtn}
              style={
                { '--active-color': part.color } as React.CSSProperties
              }
            >
              {part.label}
            </Button>
          );
        })}
      </div>

      <div className={styles.viewControls}>
        <div className={styles.rmToggleWrapper}>
          <div className={styles.rmToggle}>
            <button
              type='button'
              aria-pressed={!show1RM}
              className={`${styles.rmToggleBtn} ${!show1RM ? styles.rmActive : ''}`}
              onClick={() => onShow1RMChange(false)}
            >
              실제 무게
            </button>
            <button
              type='button'
              aria-pressed={show1RM}
              className={`${styles.rmToggleBtn} ${show1RM ? styles.rmActive : ''}`}
              onClick={() => onShow1RMChange(true)}
            >
              추정 1RM
            </button>
          </div>
          {show1RM && (
            <div className={styles.infoWrapper}>
              <InfoIcon className={styles.infoIcon} size={16} />
              <div className={styles.infoTooltip}>
                <p className={styles.infoTitle}>추정 1RM 계산 방식</p>
                <p className={styles.infoFormula}>
                  1RM = 무게 x (1 + 횟수 / 30)
                </p>
                <p className={styles.infoDesc}>
                  Epley 공식을 사용하며 1회 수행 시 입력 무게가 그대로
                  적용됩니다.
                </p>
              </div>
            </div>
          )}
        </div>
        <div className={styles.rangeControls}>
          <DropdownSelect
            value={rangePreset}
            options={RANGE_OPTIONS.map(({ key, label }) => ({
              value: key,
              label,
            }))}
            onChange={setPresetRange}
            ariaLabel='차트 기간 선택'
            displayLabel={activeRangeLabel}
          />
          {isDatePickerOpen && (
            <div className={styles.dateRangeRow}>
              <div className={styles.dateRange}>
                <input
                  aria-label='시작일'
                  type='date'
                  max={maxSelectableDate}
                  value={customStart}
                  onChange={(event) => setCustomStart(event.target.value)}
                />
                <span>—</span>
                <input
                  aria-label='종료일'
                  type='date'
                  max={maxSelectableDate}
                  value={customEnd}
                  onChange={(event) => setCustomEnd(event.target.value)}
                />
                <Button
                  type='button'
                  variant='blue'
                  size='sm'
                  className={styles.applyDateButton}
                  onClick={applyCustomRange}
                >
                  적용
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
