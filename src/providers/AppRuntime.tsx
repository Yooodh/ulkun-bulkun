'use client';

import type { ReactNode } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { usePushNotification } from '@/hooks/usePushNotification';

export default function AppRuntime({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  usePushNotification(user?.id ?? null);

  return children;
}
