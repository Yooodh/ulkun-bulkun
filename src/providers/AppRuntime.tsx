'use client';

import type { ReactNode } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { useGoogleAvatarMigration } from '@/hooks/useGoogleAvatarMigration';
import { usePushNotification } from '@/hooks/usePushNotification';

export default function AppRuntime({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  useGoogleAvatarMigration(user);
  usePushNotification(user?.id ?? null);

  return children;
}
