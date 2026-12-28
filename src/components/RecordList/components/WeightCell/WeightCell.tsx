'use client';

import { useEffect, useRef, useState } from 'react';

import { calc1RM } from '@/shared/utils/recordUtils';

import styles from './WeightCell.module.scss';

type WeightCellProps = {
  weight: number | null;
  reps: number;
  label: string;
  className?: string;
};

export default function WeightCell({
  weight,
  reps,
  label,
  className,
}: WeightCellProps) {
  const cellRef = useRef<HTMLTableCellElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node && !cellRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsidePress);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  if (weight == null || weight === 0) {
    return (
      <td data-label={label} className={className}>
        -
      </td>
    );
  }

  return (
    <td
      ref={cellRef}
      data-label={label}
      className={`${styles.weightCell} ${isOpen ? styles.open : ''} ${className ?? ''}`}
    >
      <button
        type='button'
        className={styles.weightWithTooltip}
        aria-label={`${weight}kg, ${reps}회, 추정 ${calc1RM(weight, reps)}kg`}
        aria-expanded={isOpen}
        onClick={() => {
          if (window.matchMedia('(max-width: 768px)').matches) {
            setIsOpen((open) => !open);
          }
        }}
      >
        {weight}kg
        <span className={styles.tooltip} aria-hidden='true'>
          <span>{reps}회</span>
          <span>추정 {calc1RM(weight, reps)}kg</span>
        </span>
      </button>
    </td>
  );
}
