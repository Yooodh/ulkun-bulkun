import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_PLACEHOLDER,
} from '@/shared/utils/nicknameUtils';

import styles from './NicknameInput.module.scss';

type NicknameInputProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  variant: 'setup' | 'profile';
  ariaLabel?: string;
  autoComplete?: string;
  autoCapitalize?: string;
  autoFocus?: boolean;
};

export default function NicknameInput({
  id,
  value,
  onChange,
  variant,
  ariaLabel,
  autoComplete,
  autoCapitalize,
  autoFocus,
}: NicknameInputProps) {
  return (
    <div className={`${styles.inputWrapper} ${styles[variant]}`}>
      <input
        id={id}
        type='text'
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={NICKNAME_PLACEHOLDER}
        maxLength={NICKNAME_MAX_LENGTH}
        autoComplete={autoComplete}
        autoCapitalize={autoCapitalize}
        autoFocus={autoFocus}
        aria-label={ariaLabel}
      />
      <span>
        {value.length}/{NICKNAME_MAX_LENGTH}
      </span>
    </div>
  );
}
