import { Mars, Minus, Venus } from 'lucide-react';

import styles from './GenderBadge.module.scss';

export type Gender = 'male' | 'female' | null;
type GenderBadgeProps = {
  gender?: Gender;
  size?: 'small' | 'medium';
};

export default function GenderBadge({
  gender,
  size = 'small',
}: GenderBadgeProps) {
  const Icon = gender === 'male' ? Mars : gender === 'female' ? Venus : Minus;
  const variant = gender ?? 'unknown';
  const iconSize = size === 'small' ? 12 : 14;

  return (
    <span className={`${styles.badge} ${styles[size]} ${styles[variant]}`}>
      <Icon size={iconSize} strokeWidth={2.5} />
    </span>
  );
}
