'use client';

import type { ReactNode } from 'react';

import { useAuth } from '@/shared/hooks/useAuth';
import { usePushNotification } from '@/shared/hooks/usePushNotification';
import { useGoogleAvatarMigration } from '@/shared/hooks/useGoogleAvatarMigration';

export default function AppRuntime({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  useGoogleAvatarMigration(user);
  usePushNotification(user?.id ?? null);

  return children;
}
