'use client';

import { useState } from 'react';
import Image from 'next/image';

import styles from './Avatar.module.scss';

type AvatarProps = {
  src?: string | null;
  alt: string;
  size?: number;
  priority?: boolean;
  className?: string;
  bordered?: boolean;
};

export default function Avatar({
  src,
  alt,
  size = 85,
  priority = false,
  className,
  bordered = true,
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasImage = Boolean(src?.trim()) && failedSrc !== src;

  if (!hasImage) {
    return (
      <div
        className={`${styles.fallback} ${bordered ? styles.bordered : ''}`}
        role='img'
        aria-label={alt}
      >
        <Image
          src='/assets/images/ulkun-bulkun_app_logo.png'
          alt=''
          aria-hidden='true'
          width={size}
          height={size}
          className={styles.fallbackImage}
        />
      </div>
    );
  }

  return (
    <Image
      src={src!}
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      unoptimized
      className={[
        styles.image,
        bordered ? styles.bordered : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      onError={() => setFailedSrc(src!)}
    />
  );
}
